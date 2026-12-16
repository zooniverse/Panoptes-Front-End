import { Component } from 'react';
import PropTypes from 'prop-types';
import reduce from 'lodash/reduce';
import MobileSection from './mobile-section';
import { checkWorkflowOverview, taskValidatorFunctions, ValidationValue, VALID_TASK_TYPES_FOR_MOBILE } from './mobile-validations';

class MobileSectionContainer extends Component {
  constructor(props) {
    super(props);
    this.renderMobileSection = this.renderMobileSection.bind(this);
    this.toggleChecked = this.toggleChecked.bind(this);
    this.toggleMobileFriendlyStatus = this.toggleMobileFriendlyStatus.bind(this);
    this.validate = this.validate.bind(this);
    this.state = {
      isMobileFriendly: false,
      currentTaskValidations:  reduce(taskValidatorFunctions[props.task.type], (valObj, fn, key) => {
        valObj[key] = false;
        return valObj;
      }, {}),
      workflowOverview: checkWorkflowOverview({
        workflow: props.workflow,
        project: props.project
      }),
    };
  }

  componentWillReceiveProps(nextProps) {
    this.validate(nextProps);
  }

  componentWillMount() {
    this.validate(this.props);
  }

  render() {
    const isValidTaskType = VALID_TASK_TYPES_FOR_MOBILE.includes(this.props.task.type);
    return (isValidTaskType)
      ? this.renderMobileSection()
      : null;
  }

  renderMobileSection() {
    const checked = this.props.workflow.mobile_friendly || false;
    return (
      <MobileSection
        checked={checked}
        isMobileFriendly={this.state.isMobileFriendly}
        toggleChecked={this.toggleChecked}
        currentTaskValidations={this.state.currentTaskValidations}
        workflowOverview={this.state.workflowOverview}
      />
    );
  }

  toggleChecked() {
    const { project, workflow } = this.props;
    const currentStatus = workflow.mobile_friendly || false;
    const updateWorkflow = workflow.update({
      mobile_friendly: !currentStatus
    });

    return updateWorkflow.save()
      .then(() => project.get('workflows'))
      .then(allWorkflows => {
        return allWorkflows.reduce((hasSwipeWorkflow, thisWorkflow) => {
          return (hasSwipeWorkflow)
            ? hasSwipeWorkflow
            : thisWorkflow.mobile_friendly;
        }, false);
      })
      .then(mobileFriendly => {
        return (mobileFriendly === project.mobile_friendly)
          ? true
          : this.toggleMobileFriendlyStatus();
      })
      .catch(error => console.error(error));
  }

  toggleMobileFriendlyStatus() {
    const { project } = this.props;
    const updatedProject = project.update({
      mobile_friendly: !project.mobile_friendly
    });
    return updatedProject.save()
      .catch(error => console.error(error));
  }

  validate(props) {
    const validatorArgs = { task: props.task, workflow: props.workflow, project: props.project };
    const currentTaskValidations = reduce(taskValidatorFunctions[props.task.type], (validationObj, fn, key) => {
      validationObj[key] = fn.call(this, validatorArgs);
      return validationObj;
    }, {});

    const workflowOverview = checkWorkflowOverview({
      workflow: props.workflow,
      project: props.project
    })

    console.log('+++ workflowOverview', workflowOverview)

    // Is this workflow as a whole mobile friendly?
    // The overallStatus checks if either workflowStatus or taskStatus has failed or has a warning.
    const isMobileFriendly = workflowOverview.overallStatus !== 'fail'

    this.setState({
      isMobileFriendly,
      currentTaskValidations,
      workflowOverview,
    });

    // Safety: if workflow has already been marked as mobile-friendly, BUT the
    // most recent checks say "actually, naaahhh", then revert the
    // mobile-friendly state of the workflow.
    if (!isMobileFriendly && this.props.workflow.mobile_friendly) {
      this.toggleChecked();
    }
  }
}

MobileSectionContainer.propTypes = {
  task: PropTypes.shape({
    answers: PropTypes.array,
    feedback: PropTypes.object,
    instruction: PropTypes.string,
    question: PropTypes.string,
    type: PropTypes.string,
    unlinkedTask: PropTypes.string
  }),
  workflow: PropTypes.shape({
    configuration: PropTypes.object,
    mobile_friendly: PropTypes.bool,
    tasks: PropTypes.object,
    update: PropTypes.func
  }),
  project: PropTypes.shape({
    update: PropTypes.func
  })
};

MobileSectionContainer.defaultProps = {
  task: {
    type: '',
    instruction: '',
    question: '',
    answers: [],
    feedback: {
      enabled: false
    }
  }
};

export default MobileSectionContainer;

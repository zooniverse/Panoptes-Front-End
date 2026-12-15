import React, { Component } from 'react';
import PropTypes from 'prop-types';
import filter from 'lodash/filter';
import every from 'lodash/every';
import reduce from 'lodash/reduce';
import MobileSection from './mobile-section';
import ValidationValue, { convertBooleanToValidation } from './mobile-validations';
import { values } from 'lodash';

const VALID_QUESTION_LENGTH = 200;
const VALID_TASK_TYPES_FOR_MOBILE = ['single', 'multiple', 'drawing', 'textFromSubject'];
const MARKDOWN_IMAGE = /!\[[^\]]*](:?\([^)]*\)|\[[^\]]*])/g;

function taskQuestionNotTooLong({ task }) {
  const { question } = task;
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (question) {
  //   const matchArray = question.match(MARKDOWN_IMAGE);
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       question = question.replace(imageLink, '');
  //     });
  //   }
  // }
  return convertBooleanToValidation(question ? question.length < VALID_QUESTION_LENGTH : false);
}

// A drawing task has task.instruction, instead of task.question, as the property edited in the "Main Text" input in the drawing task editor
function taskInstructionNotTooLong({ task }) {
  const { instruction } = task;
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (instruction) {
  //   const matchArray = instruction.match(MARKDOWN_IMAGE);
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       instruction = instruction.replace(imageLink, '');
  //     });
  //   }
  // }
  return convertBooleanToValidation(instruction ? instruction.length < VALID_QUESTION_LENGTH : false);
}

function taskFeedbackDisabled({ task }) {
  return convertBooleanToValidation(!task.feedback || !task.feedback.enabled);
}

function workflowOnlyHasCompatibleTasks({ workflow, project }) {
  const tasks = workflow.tasks;

  // Let's create an overview for every task in this Workflow.
  // This returns an array with entries like...
  // [ { taskKey: 'T1', status: 'pass', message: '' },
  //   { taskKey: 'T2', status: 'fail', message: 'invalidType' } ]
  const tasksOverview = Object.entries(tasks).map(([taskKey, taskBody]) => {

    // First check: is this Task type even supported?
    if (!VALID_TASK_TYPES_FOR_MOBILE.includes(taskBody?.type)) {
      return {
        taskKey,
        status: convertBooleanToValidation(false),
        message: 'invalidType'
      }

    // Second check: run a comprehensive mobile-friendly check for every supported Task. 
    } else {
      const validations = reduce(validatorFns[taskBody.type], (validationObj, fn, key) => {
        // DO NOT RUN workflowOnlyHasCompatibleTasks() obviously!
        // You'll have a recursive loop otherwise!
        if (key === 'workflowOnlyHasCompatibleTasks') { return validationObj }
        validationObj[key] = fn.call(this, { workflow, project, task: taskBody });
        return validationObj;
      }, {});

      const status =  
        Object.values(validations).some(v => v === ValidationValue.fail) ? ValidationValue.fail
        : Object.values(validations).some(v => v === ValidationValue.warning) ? ValidationValue.warning
        : ValidationValue.pass
      const message =  ''

      return {
        taskKey,
        status,
        message
      }
    }
  })

  console.log('+++ tasksOverview: ', tasksOverview);

  const overallStatus =  
        Object.values(tasksOverview).some(t => t.status === ValidationValue.fail) ? ValidationValue.fail
        : Object.values(tasksOverview).some(t => t.status === ValidationValue.warning) ? ValidationValue.warning
        : ValidationValue.pass

  return overallStatus;
}

function workflowDoesNotUseGroupedSubjectSelection({ workflow }) {
  return convertBooleanToValidation(!workflow.grouped);
}

function workflowQuestionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false);
  if (task.question) {
    const matchArray = task.question.match(MARKDOWN_IMAGE);
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true);
  }

  return validation;
}

function workflowInstructionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false);
  if (task.instruction) {
    const matchArray = task.instruction.match(MARKDOWN_IMAGE);
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true);
  }

  return validation;
}

function drawingToolTypeIsValid({ task }) {
  let validationBool = false;
  if (task.tools[0]) {
    validationBool = task.tools[0].type === 'rectangle';
  }
  return convertBooleanToValidation(validationBool);
}

function drawingTaskHasOneTool({ task }) {
  return convertBooleanToValidation(task.tools.length === 1);
}

function drawingTaskHasNoSubtasks({ task }) {
  const toolHasSubtasks = task.tools.reduce((hasSubtasks, tool) => {
    return hasSubtasks || tool.details.length > 0;
  }, false);

  return convertBooleanToValidation(!toolHasSubtasks);
}

function questionTaskHasYesAnswerAsFirstAnswer() {
  return convertBooleanToValidation(true)
}

const validatorFns = {
  single: {
    taskQuestionNotTooLong,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowQuestionHasOneOrLessImages,
    questionTaskHasYesAnswerAsFirstAnswer,
    workflowOnlyHasCompatibleTasks,
  },
  multiple: {
    taskQuestionNotTooLong,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowQuestionHasOneOrLessImages,
    workflowOnlyHasCompatibleTasks,
  },
  drawing: {
    taskInstructionNotTooLong,
    taskFeedbackDisabled,
    drawingToolTypeIsValid,
    drawingTaskHasOneTool,
    drawingTaskHasNoSubtasks,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowInstructionHasOneOrLessImages,
    workflowOnlyHasCompatibleTasks,
  },
  textFromSubject: {
    taskInstructionNotTooLong,
    workflowOnlyHasCompatibleTasks,
  }
};

class MobileSectionContainer extends Component {
  constructor(props) {
    super(props);
    this.renderMobileSection = this.renderMobileSection.bind(this);
    this.toggleChecked = this.toggleChecked.bind(this);
    this.toggleMobileFriendlyStatus = this.toggleMobileFriendlyStatus.bind(this);
    this.validate = this.validate.bind(this);
    this.state = {
      enabled: false,
      validations: reduce(validatorFns[props.task.type], (valObj, fn, key) => {
        valObj[key] = false;
        return valObj;
      }, {})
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
        enabled={this.state.enabled}
        toggleChecked={this.toggleChecked}
        validations={this.state.validations}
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
    const validations = reduce(validatorFns[props.task.type], (validationObj, fn, key) => {
      validationObj[key] = fn.call(this, validatorArgs);
      return validationObj;
    }, {});

    const enabled = every(validations, validation => validation !== ValidationValue.fail);

    this.setState({
      enabled,
      validations
    });

    if (!enabled && this.props.workflow.mobile_friendly) {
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

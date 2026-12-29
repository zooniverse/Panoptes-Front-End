import { Component } from 'react';
import counterpart from 'counterpart';
import Translate from 'react-translate-component';
import map from 'lodash/map';
import PropTypes from 'prop-types';
import { ValidationValue, TASK_INFO_STRINGS, TASK_VALIDATION_STRINGS, WORKFLOW_VALIDATION_STRINGS } from './mobile-validations';
import { Markdown } from 'markdownz'

counterpart.registerTranslations('en', {
  mobileSection: {
    title: 'Mobile App',
    download: {
      disclaimer: 'The mobile app primarily supports launch approved projects. Non-launch approved projects that are marked as mobile friendly and are in development mode (not live) will appear in the Preview section of the app for logged-in project owners and collaborators.',
      help: 'For more information about the mobile app, please see [this Help page](https://help.zooniverse.org/next-steps/mobile). The Zooniverse mobile app is available for iOS and Android.',
      iphone: 'Zooniverse for iOS',
      android: 'Zooniverse for Android'
    },
    projectEligible: 'Check this box to enable your workflow on mobile.',
    projectIneligible: 'Sorry, but the mobile app will not currently work for this workflow. See the requirements and their status below.',
    workflowOverview: 'Here\'s the status of the **overall workflow**:',
    taskOverview: 'Here\'s the status of the **current task**:',
    taskIsInvalid: 'Sorry, but the current task type isn\'t supported on the mobile app.',
    imageWarning: 'It appears that you have more than one image in your task question or drawing instruction. While this is allowed for mobile, we will only show the first image.',
    mobileHelp: 'Mobile app:  Check this box if you would like this workflow available in the mobile app',
    validationInfo: {
      workflowOverviewTaskStatusGood: 'All tasks in this workflow are OK.',
      workflowOverviewTaskStatusBad: 'Some tasks in this workflow have issues:',
      currentTaskHasIssues: 'the current task has issues. See below for details.',
      anotherTaskHasIssues: 'examine this task for details.',
      invalidType: 'this task type isn\'t supported on the mobile app.'
    },
    workflowValidations: {
      ...WORKFLOW_VALIDATION_STRINGS,  // Strings for overall workflow validations are listed in mobile-validations.js
    },
    taskInfo: {
      ...TASK_INFO_STRINGS,  // Additional information for tasks are listed in mobile-validations.js 
    },
    taskValidations: {
      ...TASK_VALIDATION_STRINGS,  // Strings for individual task validations are listed in mobile-validations.js
    },
  }
});

const APP_STORE_LINKS = {
  iphone: 'https://itunes.apple.com/us/app/zooniverse/id1194130243?mt=8',
  android: 'https://play.google.com/store/apps/details?id=com.zooniversemobile&hl=en'
};

const iconFromValidation = (validation) => {
  switch (validation) {
    case ValidationValue.pass:
      return 'fa-check';
    case ValidationValue.fail:
      return 'fa-times';
    case ValidationValue.warning:
      return 'fa-exclamation-triangle';
    default:
      return '';
  }
};

const iconColorFromValidation = (validation) => {
  switch (validation) {
    case ValidationValue.pass:
      return 'green';
    case ValidationValue.fail:
      return 'red';
    case ValidationValue.warning:
      return '#FFCC00';
    default:
      return '';
  }
};

function ValidationIcon ({ value: validationValue }) {
  const icon = iconFromValidation(validationValue);
  const color = iconColorFromValidation(validationValue);
  return (
    <i className={`fa ${icon}`} style={{ color }} aria-hidden="true" />
  )
}

const renderLink = (link, key) => {
  return (
    <li key={link}>
      <small>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Translate content={`mobileSection.download.${key}`} />
        </a>
      </small>
    </li>
  );
};

const renderValidation = (validationValue, validationCheckName, category = 'taskValidations') => {
  return (
    <li key={validationCheckName}>
      <ValidationIcon value={validationValue} />
      <Translate content={`mobileSection.${category}.${validationCheckName}`} component="small" />
    </li>
  );
};

class MobileSection extends Component {

  constructor (props) {
    super(props)
    this.renderControlsForValidTask = this.renderControlsForValidTask.bind(this)
    this.renderControlsForInvalidTask = this.renderControlsForInvalidTask.bind(this)
  }

  render () {

    const {
      checked,
      isCurrentTaskMobileFriendly,
      isWorkflowMobileFriendly,
      taskKey,
      toggleChecked,
      workflowOverview,
    } = this.props

    const helpTextKey = (isWorkflowMobileFriendly) ? 'projectEligible' : 'projectIneligible';

    return (
      <section>
        <Translate content="mobileSection.title" component="span" className="form-label" />
        <br />

        <div className="workflow-mobile-form">

          <div className="workflow-mobile-form-left-panel">

            <label
              className={`pill-button ${!isWorkflowMobileFriendly ? 'disabled' : ''} ${checked ? 'checked' : ''}`}
              htmlFor="mobile_friendly"
            >
              <input
                id="mobile_friendly"
                type="checkbox"
                disabled={!isWorkflowMobileFriendly}
                onChange={toggleChecked}
                checked={checked}
              />
              {' '}
              Enable on mobile app
            </label>

            <p>
              <Translate content={`mobileSection.${helpTextKey}`} component="small" />
            </p>

            <Markdown className='small'>
              {counterpart('mobileSection.workflowOverview')}
            </Markdown>

            <ul>
              {Object.entries(workflowOverview?.workflowValidations || {}).map(([validationName, validationValue]) =>
                renderValidation(validationValue, validationName, 'workflowValidations')
              )}
              {workflowOverview.tasksStatus !== 'fail' ? (
                <li>
                  <ValidationIcon value='pass' />
                  <Translate content={'mobileSection.validationInfo.workflowOverviewTaskStatusGood'} component='small' />
                </li>
              ) : (<>
                <li>
                  <ValidationIcon value='fail' />
                  <Translate content={'mobileSection.validationInfo.workflowOverviewTaskStatusBad'} component='small' />
                </li>
                {workflowOverview?.tasksValidations
                  ?.filter(tv => tv.status === 'fail')
                  ?.map(tv => (
                  <li key={tv.taskKey}>
                    <ValidationIcon value={tv.status} />
                    <small>
                      {tv.taskKey}: {' '}
                      {tv.taskKey === taskKey ? (
                        counterpart('mobileSection.validationInfo.currentTaskHasIssues')
                      ) : (
                        tv.message
                        ? counterpart(`mobileSection.validationInfo.${tv.message}`)
                        : counterpart('mobileSection.validationInfo.anotherTaskHasIssues')
                      )}
                    </small>
                  </li>
                ))}
              </>)}
            </ul>

            {isCurrentTaskMobileFriendly
              ? this.renderControlsForValidTask()
              : this.renderControlsForInvalidTask()
            }
            
          </div>

          <div className="workflow-mobile-form-right-panel">
            <img alt="mobile-sample" src="https://static.zooniverse.org/pfe-assets/mobile-sample.png" />
          </div>

        </div>

      </section>
    );
  }

  renderControlsForValidTask () {
    const { currentTaskValidations, task, taskKey } = this.props

    const warningView = (
      <p>
        <i className={'fa fa-exclamation-triangle'} style={{ color: '#FFCC00', paddingRight: 5 }} aria-hidden="true" />
        <Translate content={'mobileSection.imageWarning'} component="small" />
      </p>
    );

    return (<>
      <Markdown className='small'>
        {counterpart('mobileSection.taskOverview')}
      </Markdown>
      <ul>
        {Object.entries(currentTaskValidations || {}).map(([validationName, validationValue]) =>
          renderValidation(validationValue, validationName, 'taskValidations')
        )}
      </ul>

      {TASK_INFO_STRINGS[task?.type] && (
        <Markdown className='small'>
          {counterpart(`mobileSection.taskInfo.${task?.type}`)}
        </Markdown>
      )}

      <p className="form-help">
        <Translate content="mobileSection.download.disclaimer" component="small" />
      </p>

      <Markdown className='small'>
        {counterpart('mobileSection.download.help')}
      </Markdown>

      <ul>
        {map(APP_STORE_LINKS, renderLink)}
      </ul>

      {
        currentTaskValidations.workflowQuestionHasOneOrLessImages === ValidationValue.warning ? warningView : null
      }

      {
        currentTaskValidations.workflowInstructionHasOneOrLessImages === ValidationValue.warning ? warningView : null
      }
    </>)
  }

  renderControlsForInvalidTask () {
    return (<>
      <p><ValidationIcon value='fail' /> <Translate content={`mobileSection.taskIsInvalid`} component='small' /></p>
    </>)
  }
}

MobileSection.propTypes = {
  checked: PropTypes.bool,
  currentTaskType: PropTypes.string,
  currentTaskValidations: PropTypes.shape({
    workflowQuestionHasOneOrLessImages: PropTypes.string
  }),
  isCurrentTaskMobileFriendly: PropTypes.bool,
  isWorkflowMobileFriendly: PropTypes.bool,
  task: PropTypes.object,
  taskKey: PropTypes.string,
  toggleChecked: PropTypes.func,
  workflowOverview: PropTypes.object,
};

export default MobileSection;

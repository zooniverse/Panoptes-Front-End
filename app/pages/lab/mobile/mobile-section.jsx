import { Component } from 'react';
import counterpart from 'counterpart';
import Translate from 'react-translate-component';
import map from 'lodash/map';
import PropTypes from 'prop-types';
import { ValidationValue, TASK_VALIDATION_STRINGS, WORKFLOW_OVERVIEW_STRINGS } from './mobile-validations';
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
    imageWarning: 'It appears that you have more than one image in your task question or drawing instruction. While this is allowed for mobile, we will only show the first image.',
    mobileHelp: 'Mobile app:  Check this box if you would like this workflow available in the mobile app',
    workflowOverview: {
      ...WORKFLOW_OVERVIEW_STRINGS,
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

const renderValidation = (validationValue, validationCheckName) => {
  const icon = iconFromValidation(validationValue);
  const color = iconColorFromValidation(validationValue);
  return (
    <li key={validationCheckName}>
      <Translate content={`mobileSection.taskValidations.${validationCheckName}`} component="small" />
      <i className={`fa ${icon}`} style={{ color }} aria-hidden="true" />
    </li>
  );
};

class MobileSection extends Component {

  render() {
    const warningView = (
      <p>
        <i className={'fa fa-exclamation-triangle'} style={{ color: '#FFCC00', paddingRight: 5 }} aria-hidden="true" />
        <Translate content={'mobileSection.imageWarning'} component="small" />
      </p>
    );

    const helpTextKey = (this.props.isMobileFriendly) ? 'projectEligible' : 'projectIneligible';
    return (
      <section>
        <Translate content="mobileSection.title" component="span" className="form-label" />
        <br />

        <div className="workflow-mobile-form">

          <div className="workflow-mobile-form-left-panel">

            <label
              className="pill-button"
              htmlFor="mobile_friendly"
            >
              <input
                id="mobile_friendly"
                type="checkbox"
                disabled={!this.props.isMobileFriendly}
                onChange={this.props.toggleChecked}
                checked={this.props.checked}
              />
              {' '}
              Enable on mobile app
            </label>

            <p>
              <Translate content={`mobileSection.${helpTextKey}`} component="small" />
            </p>

            {
              this.props.taskValidations.workflowQuestionHasOneOrLessImages === ValidationValue.warning ? warningView : null
            }

            {
              this.props.taskValidations.workflowInstructionHasOneOrLessImages === ValidationValue.warning ? warningView : null
            }

            <ul>
              {map(this.props.taskValidations, renderValidation)}
            </ul>

            <p className="form-help">
              <Translate content="mobileSection.download.disclaimer" component="small" />
            </p>

            <p className="form-help" style={{ fontSize: 'smaller' }}>
              <Markdown>
                {counterpart('mobileSection.download.help')}
              </Markdown>
            </p>

            <ul>
              {map(APP_STORE_LINKS, renderLink)}
            </ul>
          </div>

          <div className="workflow-mobile-form-right-panel">
            <img alt="mobile-sample" src="https://static.zooniverse.org/pfe-assets/mobile-sample.png" />
          </div>

        </div>

      </section>
    );
  }
}

MobileSection.propTypes = {
  workflowOverview: {

  },
  taskValidations: PropTypes.shape({
    workflowQuestionHasOneOrLessImages: PropTypes.string
  }),
  isMobileFriendly: PropTypes.bool,
  toggleChecked: PropTypes.func,
  checked: PropTypes.bool
};

export default MobileSection;

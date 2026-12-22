import PropTypes from 'prop-types';
import { useState } from 'react';
import Translate from 'react-translate-component';
import counterpart from 'counterpart';

/* eslint-disable max-len */
counterpart.registerTranslations('en', {
  FeedbackSection: {
    title: 'Feedback',
    enable: 'Enable feedback on this task',
    notAvailable: 'Feedback is not available for this task.',
    help: 'Feedback can help your volunteers improve their accuracy by checking their classification of known subjects, and reporting back on the results in the classification summary. Feedback is only available for certain task types and can be configured with a variety of rules. For more information, see %(feedbackHelpLink)s.',
    newRule: 'Create new feedback rule',
    edit: 'Edit',
    del: 'Delete',
    trainingConfig: {
      info: 'The following configuration values affect the whole workflow.',
      setIds: 'Training Set IDs',
      setIdsHelp: 'Comma-separated numbers. Example: 1001,1002,1003',
      chances: 'Training Chances',
      chancesHelp: 'Comma-separated numbers. Example: 0.1,0.25,0.5',
      defaultChance: 'Tranining Default Chance',
      defaultChanceHelp: 'A single number. Example: 0.5',
    },
  }
});
/* eslint-enable max-len */


/*
Converts an Array, a String, or a possible non-value to a String. We need this
function because the values returned from workflow.configuration.whatever can be
a bit ad-hoc. Here's the input=>output logic
- undefined or null => ""
- [1,2,3] => "1,2,3"
- "text" => "text"
- Fallback: "" (empty string)
 */
function valueToString (val) {
  if (val === undefined || val === null) return ''
  if (Array.isArray(val)) return val.join(',')
  return val?.toString() || ''
}

function FeedbackSection({ deleteRule, editRule, rules, trainingConfig = {}, updateTrainingConfig }) {
  const feedbackHelpLink = <a href="https://help.zooniverse.org/next-steps/feedback/" target="_blank">Zooniverse Help / Next Steps / Feedback</a>;

  // Buffer for user input. Data is stored here as strings.
  const [ currentTrainingConfig, setCurrentTrainingConfig ] = useState({ 
    training_set_ids: valueToString(trainingConfig?.training_set_ids),
    training_chances: valueToString(trainingConfig?.training_chances),
    training_default_chance: valueToString(trainingConfig?.training_default_chance),
  })

  function onTrainingConfigBlur (e) {
    const configName = e.target.name
    const configValue = e.target.value

    const correctedValue = updateTrainingConfig(configName, configValue)
    const correctedValueAsString = valueToString(correctedValue)
    const updatedConfig = {
      ...currentTrainingConfig,
      [configName]: correctedValueAsString
    }
    setCurrentTrainingConfig(updatedConfig)
  }

  function onTrainingConfigChange (e) {
    const configName = e.target.name
    const configValue = e.target.value
    const updatedConfig = {
      ...currentTrainingConfig,
      [configName]: configValue
    }
    setCurrentTrainingConfig(updatedConfig)
  }

  return (
    <div className="feedback-section">
      <Translate
        content="FeedbackSection.title"
        className="form-label"
        component="div"
      />
      <Translate
        content="FeedbackSection.help"
        className="form-help"
        component="small"
        feedbackHelpLink={feedbackHelpLink}
      />

      <ul>
        {rules.map(rule =>
          <li key={rule.id} className="feedback-section__feedback-item">
            <span className="feedback-section__feedback-item-label">
              {rule.id}
            </span>
            <Translate
              component="button"
              content="FeedbackSection.edit"
              onClick={editRule.bind(this, rule)}
            />
            <Translate
              component="button"
              content="FeedbackSection.del"
              onClick={deleteRule.bind(this, rule.id)}
            />
          </li>
        )}
      </ul>

      <Translate
        content="FeedbackSection.newRule"
        className="form-help"
        component="button"
        onClick={editRule.bind(this, {})}
      />

      {/*
      Training Configuration Section
      Changes here applies to the WORKFLOW (i.e. workflow.configuration.etc)
      instead of making changes to the current TASK.
       */}
      <div className='feedback-section__training-config'>
        <p>
          {counterpart('FeedbackSection.trainingConfig.info')}
        </p>
        <div className='feedback-section__training-config__item'>
          <label>
            <span>
              {counterpart('FeedbackSection.trainingConfig.setIds')}:
            </span>
            <input
              name='training_set_ids'
              onBlur={onTrainingConfigBlur}
              onChange={onTrainingConfigChange}
              type='text'
              value={currentTrainingConfig?.['training_set_ids']}
            />
          </label>
          <p>{counterpart('FeedbackSection.trainingConfig.setIdsHelp')}</p>
        </div>
        <div className='feedback-section__training-config__item'>
          <label>
            <span>
              {counterpart('FeedbackSection.trainingConfig.chances')}:
            </span>
            <input
              name='training_chances'
              onBlur={onTrainingConfigBlur}
              onChange={onTrainingConfigChange}
              type='text'
              value={currentTrainingConfig?.['training_chances']}
            />
          </label>
          <p>{counterpart('FeedbackSection.trainingConfig.chancesHelp')}</p>
        </div>
        <div className='feedback-section__training-config__item'>
          <label>
            <span>
              {counterpart('FeedbackSection.trainingConfig.defaultChance')}:
            </span>
            <input
              name='training_default_chance'
              onBlur={onTrainingConfigBlur}
              onChange={onTrainingConfigChange}
              type='text'
              value={currentTrainingConfig?.['training_default_chance']}
            />
          </label>
          <p>{counterpart('FeedbackSection.trainingConfig.defaultChanceHelp')}</p>
        </div>
      </div>
    </div>
  );
}

FeedbackSection.propTypes = {
  deleteRule: PropTypes.func,
  editRule: PropTypes.func,
  rules: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string
  })),
  trainingConfig: PropTypes.shape({
    training_set_ids: PropTypes.arrayOf(PropTypes.number),
    training_chances: PropTypes.arrayOf(PropTypes.number),
    training_default_chance: PropTypes.number,
  }),
  updateTrainingConfig: PropTypes.func,
};

export default FeedbackSection;
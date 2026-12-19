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
    del: 'Delete'
  }
});
/* eslint-enable max-len */

function FeedbackSection({ deleteRule, editRule, rules, trainingConfig = {}, updateTrainingConfig }) {
  const feedbackHelpLink = <a href="https://help.zooniverse.org/next-steps/feedback/" target="_blank">Zooniverse Help / Next Steps / Feedback</a>;

  // Buffer for user input. Data is stored here as strings.
  const [ currentTrainingConfig, setCurrentTrainingConfig ] = useState({ 
    training_set_ids: trainingConfig?.training_set_ids || '',
    training_chances: trainingConfig?.training_chances || '',
    training_default_chance: trainingConfig?.training_default_chance || '',
  })

  function onTrainingConfigBlur (e) {
    const configName = e.target.dataset.trainingconfigname
    const configValue = e.target.value

    const correctedValue = updateTrainingConfig(configName, configValue)
    const correctedValueAsString = correctedValue?.toString() || ''
    const updatedConfig = {
      ...currentTrainingConfig,
      [configName]: correctedValueAsString
    }
    setCurrentTrainingConfig(updatedConfig)
  }

  function onTrainingConfigChange (e) {
    const configName = e.target.dataset.trainingconfigname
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

      <div style={{ margin: '1em 0', color: '#646464', border: '1px solid #c0c0c0', padding: '0.25em 0.5em' }}>
        <p style={{ fontSize: 'smaller' }}>The following configuration will apply to the <strong>whole workflow</strong>:</p>
        <label>
          Training Set IDs:{' '}
          <input
            type="text"
          />
        </label>
        <p style={{ fontSize: 'smaller' }}>Comma-separated numbers. Example: 1001,1002,1003</p>
        <label>
          Training Chances:{' '}
          <input
            type="text"
          />
        </label>
        <p style={{ fontSize: 'smaller' }}>Comma-separated numbers. Example: 0.1,0.25,0.5</p>
        <label>
          Training Default Chance:{' '}
          <input
            data-trainingconfigname='training_default_chance'
            onBlur={onTrainingConfigBlur}
            onChange={onTrainingConfigChange}
            type='text'
            value={currentTrainingConfig?.['training_default_chance']}
          />
        </label>
        <p style={{ fontSize: 'smaller' }}>A single number. Example: 0.5 (i.e. 50% chance)</p>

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
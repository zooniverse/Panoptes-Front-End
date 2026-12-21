import PropTypes from 'prop-types';
import React, { Component } from 'react';
import ModalFormDialog from 'modal-form/dialog';
import _ from 'lodash';
import FeedbackSection from '../components/feedback-section';
import RuleEditorModal from './rule-editor-modal-container';

class FeedbackSectionContainer extends Component {
  constructor(props) {
    super(props);
    this.deleteRule = this.deleteRule.bind(this);
    this.openRuleEditorModal = this.openRuleEditorModal.bind(this);
    this.saveRule = this.saveRule.bind(this);
    this.saveTaskChanges = this.saveTaskChanges.bind(this);
    this.updateTrainingConfig = this.updateTrainingConfig.bind(this)
  }

  deleteRule(ruleId) {
    const editedTask = _.assign({}, this.props.task);
    editedTask.feedback.rules = _.reject(editedTask.feedback.rules, ['id', ruleId]);
    this.saveTaskChanges(editedTask);
  }

  openRuleEditorModal(rule = {}) {
    const modalComponent = (<RuleEditorModal
      rule={rule}
      saveRule={this.saveRule}
    />);
    const modalOptions = {
      closeButton: true
    };

    // We return false in the catch, as ModalFormDialog rejects its promise
    // if the dialog is cancelled, and that doesn't need to be logged.
    ModalFormDialog.alert(modalComponent, modalOptions)
      .catch(() => false);
  }

  saveRule(rule) {
    const editedTask = _.defaults({}, this.props.task, {
      feedback: {
        enabled: false,
        rules: []
      }
    });

    editedTask.feedback.rules = _.unionBy([rule], editedTask.feedback.rules, 'id');
    this.saveTaskChanges(editedTask);
  }

  saveTaskChanges(task) {
    const editedTask = _.assign({}, task);
    editedTask.feedback.enabled = editedTask.feedback.rules.length > 0;
    this.props.updateTask(editedTask);
  }

  // Updates the Workflow's configuration with training data.
  // - Also enforces valid value ranges.
  // - Also also returns the corrected/cleaned value so the UI can update too.
  updateTrainingConfig (configName, value = '') {
    let correctedValue = value

    switch (configName) {
      case 'training_set_ids':
        correctedValue = value
          .split(',')
          .map(v => parseFloat(v))
          .filter(v => !isNaN(v))
        if (correctedValue.length === 0) { correctedValue = undefined }
        break
      
      case 'training_chances':
        correctedValue = value
          .split(',')
          .map(v => parseFloat(v))
          .filter(v => !isNaN(v))
        if (correctedValue.length === 0) { correctedValue = undefined }
        break

      case 'training_default_chance':
        correctedValue = parseFloat(value)
        if (isNaN(correctedValue)) {
          correctedValue = undefined
        }
        break
        
      default:
        // Whoops, not a recognised training config name.
        return null
    }

    // Save changes to workflow.
    // Protip: if the correctedValue is undefined, then the config is removed
    // from workflow.configuration.
    this.props.updateWorkflowConfig(configName, correctedValue)
    return correctedValue
  }

  render() {
    const rules = _.get(this.props.task, 'feedback.rules', []);
    const trainingConfig = {
      training_set_ids: this.props.workflowConfig?.training_set_ids,
      training_chances: this.props.workflowConfig?.training_chances,
      training_default_chance: this.props.workflowConfig?.training_default_chance,
    }
    
    return (
      <FeedbackSection
        deleteRule={this.deleteRule}
        editRule={this.openRuleEditorModal}
        rules={rules}
        trainingConfig={trainingConfig}
        updateTrainingConfig={this.updateTrainingConfig}
      />
    );
  }
}

FeedbackSectionContainer.propTypes = {
  task: PropTypes.shape({
    type: PropTypes.string,
    feedback: PropTypes.shape({
      enabled: PropTypes.bool
    })
  }),
  updateTask: PropTypes.func,
  updateWorkflowConfig: PropTypes.func,
  workflowConfig: PropTypes.object,
};

export default FeedbackSectionContainer;
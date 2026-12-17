/* eslint
  func-names: 0,
  import/no-extraneous-dependencies: 0,
  no-shadow: 0,
  prefer-arrow-callback: 0,
  prefer-const: 0,
  'react/jsx-boolean-value': ['error', 'always'],
  'react/jsx-filename-extension': 0
*/

/* global describe, it, beforeEach, afterEach */

import { shallow, mount } from 'enzyme';
import React from 'react';
import assert from 'assert';
import isBoolean from 'lodash/isBoolean';
import isFunction from 'lodash/isFunction';

import MobileSectionContainer from './mobile-section-container';
import * as fixtures from './mobile-section-container.fixtures';

let wrapper;
let component;

function setup({
  task = fixtures.task(),
  workflow = fixtures.workflow(),
  project = fixtures.project()
} = {}) {
  wrapper = shallow(
    <MobileSectionContainer
      task={task}
      taskKey="T0"
      workflow={workflow}
      project={project}
    />
  );
  component = wrapper.find('MobileSection').first();
}

function tearDown() {
  component = null;
  wrapper = null;
}

describe('<MobileSectionContainer />', function () {
  describe('rendering', function () {
    beforeEach(setup);
    afterEach(tearDown);

    it('should render without crashing', function () {
      assert.strictEqual(wrapper.length, 1);
    });

    it('should render MobileSection for supported task types', function () {
      const tasks = [
        fixtures.task({ type: 'single' }),
        fixtures.task({ type: 'multiple' }),
        fixtures.task({
          type: 'drawing',
          instruction: 'Draw the subject',
          tools: [{ type: 'rectangle', details: [] }]
        }),
        fixtures.task({
          type: 'textFromSubject',
          instruction: 'Read the subject'
        })
      ];
      tasks.forEach(task => {
        setup({ task });
        assert.strictEqual(component.length, 1);
      });
    });

    it('should render MobileSection for unsupported task types', function () {
      setup({ task: fixtures.task({ type: 'survey' }) });
      assert.strictEqual(component.length, 1);
    });
  });

  describe('MobileSection props', function () {
    beforeEach(setup);
    afterEach(tearDown);

    it('should pass task and overview props', function () {
      assert.strictEqual(component.props().task.type, 'single');
      assert.strictEqual(component.props().taskKey, 'T0');
      assert.strictEqual(typeof component.props().currentTaskValidations, 'object');
      assert.strictEqual(typeof component.props().workflowOverview, 'object');
    });

    it('should pass the current task validity', function () {
      assert.strictEqual(component.props().isCurrentTaskMobileFriendly, true);

      setup({ task: fixtures.task({ type: 'survey' }) });
      assert.strictEqual(component.props().isCurrentTaskMobileFriendly, false);
    });

    it('should pass the workflow validity', function () {
      assert.strictEqual(component.props().isWorkflowMobileFriendly, true);

      const workflow = fixtures.workflow({ grouped: true });
      assert.strictEqual(workflow.grouped, true);
      setup({ workflow });
      assert.strictEqual(component.props().workflowOverview.overallStatus, 'fail');
      assert.strictEqual(component.props().isWorkflowMobileFriendly, false);
    });

    it('should pass boolean checked and isWorkflowMobileFriendly props', function () {
      assert.strictEqual(isBoolean(component.props().checked), true);
      assert.strictEqual(isBoolean(component.props().isWorkflowMobileFriendly), true);
    });

    it('should pass toggleChecked as a function', function () {
      assert.strictEqual(isFunction(component.props().toggleChecked), true);
    });

    it('should pass current task validations for the task type', function () {
      const validations = component.props().currentTaskValidations;
      assert.strictEqual(validations.taskQuestionNotTooLong, 'pass');
      assert.strictEqual(validations.workflowQuestionHasOneOrLessImages, 'pass');
    });
  });

  describe('checked prop', function () {
    beforeEach(setup);
    afterEach(tearDown);

    it('should reflect workflow.mobile_friendly', function () {
      assert.strictEqual(component.props().checked, true);

      setup({ workflow: fixtures.workflow({ mobile_friendly: false }) });
      assert.strictEqual(component.props().checked, false);
    });

    it('should be unchecked after validation becomes invalid', function () {
      const badTask = fixtures.task({
        question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla ut dui erat. Vivamus est nisl, accumsan non urna at, elementum tempor urna. Sed eget pulvinar eros. Nunc placerat metus bibendum lacus elementum, vitae sagittis mi tincidunt. This text is deliberately much longer than two hundred characters.'
      });
      const badWorkflow = fixtures.workflow({
        tasks: {
          T0: badTask
        }
      });
      setup({ task: badTask, workflow: badWorkflow });

      assert.strictEqual(component.props().checked, false);
    });
  });

  describe('toggling', function () {
    it('should update the original workflow props when toggled', function (done) {
      const workflow = fixtures.workflow();
      const project = fixtures.project();
      const mounted = mount(
        <MobileSectionContainer
          project={project}
          task={fixtures.task()}
          taskKey="T0"
          workflow={workflow}
        />
      );
      const section = mounted.find('MobileSection').first();

      section.props().toggleChecked()
        .then(function () {
          mounted.update();
          assert.strictEqual(mounted.props().workflow.mobile_friendly, false);
          done();
        })
        .catch(done);
    });
  });
});

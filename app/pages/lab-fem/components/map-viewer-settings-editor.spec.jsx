/* eslint prefer-arrow-callback: 0, func-names: 0, 'react/jsx-filename-extension': 0 */
/* global describe, it */

import { shallow } from 'enzyme';
import React from 'react';
import assert from 'assert';
import sinon from 'sinon';
import MapViewerSettingsEditor from './map-viewer-settings-editor';
import mockPanoptesResource from '../../../../test/mock-panoptes-resource';

const CONFIG = 'configuration.subject_viewer_config';

function mountWithConfig(subject_viewer_config) {
  const workflow = mockPanoptesResource('workflows', {
    configuration: { subject_viewer_config }
  });
  const wrapper = shallow(<MapViewerSettingsEditor workflow={workflow} />);
  return { workflow, wrapper };
}

const field = (wrapper, name) => wrapper.find(`[name="${CONFIG}.${name}"]`);

function change(wrapper, name, target) {
  field(wrapper, name).simulate('change', {
    target: { name: `${CONFIG}.${name}`, dataset: {}, ...target }
  });
}

describe('MapViewerSettingsEditor: zoom', function () {
  ['zoom', 'minZoom', 'maxZoom', 'maxFitZoom'].forEach(function (key) {
    it(`has a number field for view.${key}, blank when the workflow sets none`, function () {
      const { wrapper } = mountWithConfig({});
      assert.equal(field(wrapper, `view.${key}`).prop('type'), 'number');
      assert.equal(field(wrapper, `view.${key}`).prop('value'), '');
    });
  });

  it('shows the zoom the workflow sets', function () {
    const { wrapper } = mountWithConfig({ view: { minZoom: 8 } });
    assert.equal(field(wrapper, 'view.minZoom').prop('value'), 8);
  });

  it('saves a typed zoom as a number', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'view.maxZoom', { type: 'number', value: '18' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.maxZoom`]: 18 });
  });

  it('saves a cleared zoom as null, so the classifier uses its own', function () {
    const { workflow, wrapper } = mountWithConfig({ view: { maxZoom: 18 } });
    change(wrapper, 'view.maxZoom', { type: 'number', value: '' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.maxZoom`]: null });
  });
});

describe('MapViewerSettingsEditor: controls', function () {
  ['units', 'coordinateSearch', 'measure'].forEach(function (key) {
    it(`has a checkbox for controls.${key}, ticked when the workflow sets nothing`, function () {
      const { wrapper } = mountWithConfig({});
      assert.equal(field(wrapper, `controls.${key}`).prop('type'), 'checkbox');
      assert.equal(field(wrapper, `controls.${key}`).prop('checked'), true);
    });
  });

  it('shows a control the workflow turns off as unticked', function () {
    const { wrapper } = mountWithConfig({ controls: { measure: false } });
    assert.equal(field(wrapper, 'controls.measure').prop('checked'), false);
  });

  it('saves an unticked control as false', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'controls.coordinateSearch', { type: 'checkbox', checked: false });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.controls.coordinateSearch`]: false });
  });

  it('offers the five units for controls.defaultUnit, meters when the workflow sets none', function () {
    const { wrapper } = mountWithConfig({});
    const values = field(wrapper, 'controls.defaultUnit').find('option').map(option => option.prop('value'));
    assert.deepEqual(values, ['meters', 'kilometers', 'feet', 'miles', 'nautical miles']);
    assert.equal(field(wrapper, 'controls.defaultUnit').prop('value'), 'meters');
  });
});

describe('MapViewerSettingsEditor: panes', function () {
  it('has a text field for each pane label, showing what the workflow sets', function () {
    const { wrapper } = mountWithConfig({ pane_labels: { map: 'Map', photo: 'Air photo' } });
    assert.equal(field(wrapper, 'pane_labels.map').prop('value'), 'Map');
    assert.equal(field(wrapper, 'pane_labels.photo').prop('value'), 'Air photo');
  });

  it('saves a typed pane label', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'pane_labels.photo', { type: 'text', value: 'Air photo 1957' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.pane_labels.photo`]: 'Air photo 1957' });
  });

  it('has a number field for split from 25 to 75, 50 when the workflow sets none', function () {
    const { wrapper } = mountWithConfig({});
    const split = field(wrapper, 'split');
    assert.equal(split.prop('type'), 'number');
    assert.equal(split.prop('min'), 25);
    assert.equal(split.prop('max'), 75);
    assert.equal(split.prop('placeholder'), '50');
  });

  it('saves a typed split as a number', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'split', { type: 'number', value: '60' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.split`]: 60 });
  });
});

/* eslint prefer-arrow-callback: 0, func-names: 0, 'react/jsx-filename-extension': 0 */
/* global describe, it */

import { shallow } from 'enzyme';
import React from 'react';
import assert from 'assert';
import sinon from 'sinon';
import MapViewSettingsEditor from './map-view-settings-editor';
import mockPanoptesResource from '../../../../test/mock-panoptes-resource';

const CONFIG = 'configuration.subject_viewer_config';

function mountWithConfig(subject_viewer_config) {
  const workflow = mockPanoptesResource('workflows', {
    configuration: { subject_viewer_config }
  });
  const wrapper = shallow(<MapViewSettingsEditor workflow={workflow} />);
  return { workflow, wrapper };
}

const field = (wrapper, name) => wrapper.find(`[name="${CONFIG}.${name}"]`);

function change(wrapper, name, target) {
  field(wrapper, name).simulate('change', {
    target: { name: `${CONFIG}.${name}`, dataset: {}, ...target }
  });
}

describe('MapViewSettingsEditor: projection', function () {
  it('offers Web Mercator and Antarctic Polar Stereographic', function () {
    const { wrapper } = mountWithConfig({});
    const values = field(wrapper, 'view.projection').find('option').map(option => option.prop('value'));
    assert.deepEqual(values, ['EPSG:3857', 'EPSG:3031']);
  });

  it('shows Web Mercator when the workflow names no projection', function () {
    const { wrapper } = mountWithConfig(undefined);
    assert.equal(field(wrapper, 'view.projection').prop('value'), 'EPSG:3857');
  });

  it('shows the projection the workflow names', function () {
    const { wrapper } = mountWithConfig({ view: { projection: 'EPSG:3031' } });
    assert.equal(field(wrapper, 'view.projection').prop('value'), 'EPSG:3031');
  });

  it('saves the chosen projection', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'view.projection', { type: 'select-one', value: 'EPSG:3031' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.projection`]: 'EPSG:3031' });
  });
});

describe('MapViewSettingsEditor: zoom and rotation', function () {
  ['zoom', 'minZoom', 'maxZoom', 'rotation'].forEach(function (key) {
    it(`has a number field for view.${key}, blank when the workflow sets none`, function () {
      const { wrapper } = mountWithConfig({});
      assert.equal(field(wrapper, `view.${key}`).prop('type'), 'number');
      assert.equal(field(wrapper, `view.${key}`).prop('value'), '');
    });
  });

  it('shows the value the workflow sets', function () {
    const { wrapper } = mountWithConfig({ view: { minZoom: 8, rotation: 90 } });
    assert.equal(field(wrapper, 'view.minZoom').prop('value'), 8);
    assert.equal(field(wrapper, 'view.rotation').prop('value'), 90);
  });

  it('saves a typed value as a number', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'view.maxZoom', { type: 'number', value: '18' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.maxZoom`]: 18 });
  });

  it('saves a cleared value as null, so the classifier uses its default', function () {
    const { workflow, wrapper } = mountWithConfig({ view: { maxZoom: 18 } });
    change(wrapper, 'view.maxZoom', { type: 'number', value: '' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.maxZoom`]: null });
  });
});

describe('MapViewSettingsEditor: opening box', function () {
  const edge = (wrapper, name) => wrapper.find(`[data-edge="${name}"]`);
  const type = (wrapper, name, value) => edge(wrapper, name).simulate('change', { target: { value } });

  it('describes the opening box as a bounding box', function () {
    const { wrapper } = mountWithConfig({});
    const setting = wrapper.find('.workflow-map-view-setting').first();
    assert.equal(setting.find('strong').text(), 'Opening box');
    assert.match(setting.find('small').text(), /bounding box/);
  });

  it('has a blank number field for each edge when the workflow sets no box', function () {
    const { wrapper } = mountWithConfig({});
    ['west', 'south', 'east', 'north'].forEach(function (name) {
      assert.equal(edge(wrapper, name).prop('type'), 'number');
      assert.equal(edge(wrapper, name).prop('value'), '');
    });
  });

  it('shows the box the workflow sets, as west, south, east, north', function () {
    const { wrapper } = mountWithConfig({ view: { bbox: [-91.05, 47.96, -90.97, 48.01] } });
    assert.deepEqual(
      ['west', 'south', 'east', 'north'].map(name => edge(wrapper, name).prop('value')),
      ['-91.05', '47.96', '-90.97', '48.01']
    );
  });

  it('saves nothing while the box is only partly filled in', function () {
    const { workflow, wrapper } = mountWithConfig({});
    type(wrapper, 'west', '-91.05');
    type(wrapper, 'south', '47.96');
    sinon.assert.notCalled(workflow.update);
    assert.equal(edge(wrapper, 'west').prop('value'), '-91.05');
  });

  it('saves the box once all four edges are filled in', function () {
    const { workflow, wrapper } = mountWithConfig({});
    type(wrapper, 'west', '-91.05');
    type(wrapper, 'south', '47.96');
    type(wrapper, 'east', '-90.97');
    type(wrapper, 'north', '48.01');
    sinon.assert.calledOnce(workflow.update);
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.bbox`]: [-91.05, 47.96, -90.97, 48.01] });
  });

  it('saves null once all four edges are cleared, so the map opens on each subject', function () {
    const { workflow, wrapper } = mountWithConfig({ view: { bbox: [1, 2, 3, 4] } });
    ['west', 'south', 'east', 'north'].forEach(name => type(wrapper, name, ''));
    sinon.assert.calledOnce(workflow.update);
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.view.bbox`]: null });
  });
});

describe('MapViewSettingsEditor: controls', function () {
  ['units', 'coordinateSearch'].forEach(function (key) {
    it(`has a checkbox for controls.${key}, ticked when the workflow sets nothing`, function () {
      const { wrapper } = mountWithConfig({});
      assert.equal(field(wrapper, `controls.${key}`).prop('type'), 'checkbox');
      assert.equal(field(wrapper, `controls.${key}`).prop('checked'), true);
    });
  });

  it('shows a control the workflow turns off as unticked, and leaves the other ticked', function () {
    const { wrapper } = mountWithConfig({ controls: { units: false } });
    assert.equal(field(wrapper, 'controls.units').prop('checked'), false);
    assert.equal(field(wrapper, 'controls.coordinateSearch').prop('checked'), true);
  });

  it('saves an unticked control as false', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'controls.coordinateSearch', { type: 'checkbox', checked: false });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.controls.coordinateSearch`]: false });
  });
});

describe('MapViewSettingsEditor: panel labels', function () {
  [['map', 'Map'], ['image', 'Image']].forEach(function ([key, placeholder]) {
    it(`has a text field for panel_labels.${key}, blank with the default "${placeholder}" shown in it`, function () {
      const { wrapper } = mountWithConfig({});
      assert.equal(field(wrapper, `panel_labels.${key}`).prop('type'), 'text');
      assert.equal(field(wrapper, `panel_labels.${key}`).prop('value'), '');
      assert.equal(field(wrapper, `panel_labels.${key}`).prop('placeholder'), placeholder);
    });
  });

  it('shows the names the workflow sets', function () {
    const { wrapper } = mountWithConfig({ panel_labels: { map: 'Satellite map', image: 'Air photo' } });
    assert.equal(field(wrapper, 'panel_labels.map').prop('value'), 'Satellite map');
    assert.equal(field(wrapper, 'panel_labels.image').prop('value'), 'Air photo');
  });

  it('saves a typed name', function () {
    const { workflow, wrapper } = mountWithConfig({});
    change(wrapper, 'panel_labels.image', { type: 'text', value: 'Air photo' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.panel_labels.image`]: 'Air photo' });
  });

  it('saves a cleared name as null, so the classifier shows its default', function () {
    const { workflow, wrapper } = mountWithConfig({ panel_labels: { map: 'Satellite map' } });
    change(wrapper, 'panel_labels.map', { type: 'text', value: '' });
    sinon.assert.calledWith(workflow.update, { [`${CONFIG}.panel_labels.map`]: null });
  });
});

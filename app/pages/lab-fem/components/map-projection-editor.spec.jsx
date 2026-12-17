/* eslint prefer-arrow-callback: 0, func-names: 0, 'react/jsx-filename-extension': 0 */
/* global describe, it */

import { shallow } from 'enzyme';
import React from 'react';
import assert from 'assert';
import sinon from 'sinon';
import MapProjectionEditor from './map-projection-editor';
import mockPanoptesResource from '../../../../test/mock-panoptes-resource';

const PROJECTION_PATH = 'configuration.subject_viewer_config.projection';

function mountWithConfig(subject_viewer_config) {
  const workflow = mockPanoptesResource('workflows', {
    configuration: { subject_viewer_config }
  });
  const wrapper = shallow(<MapProjectionEditor workflow={workflow} />);
  return { workflow, wrapper };
}

describe('MapProjectionEditor', function () {
  it('offers Web Mercator and Antarctic Polar Stereographic', function () {
    const { wrapper } = mountWithConfig({});
    const values = wrapper.find(`select[name="${PROJECTION_PATH}"] option`).map(option => option.prop('value'));
    assert.deepEqual(values, ['EPSG:3857', 'EPSG:3031']);
  });

  it('shows Web Mercator when the workflow names no projection', function () {
    const { wrapper } = mountWithConfig(undefined);
    assert.equal(wrapper.find(`select[name="${PROJECTION_PATH}"]`).prop('value'), 'EPSG:3857');
  });

  it('shows the projection the workflow names', function () {
    const { wrapper } = mountWithConfig({ projection: 'EPSG:3031' });
    assert.equal(wrapper.find(`select[name="${PROJECTION_PATH}"]`).prop('value'), 'EPSG:3031');
  });

  it('writes the chosen projection to the workflow configuration', function () {
    const { workflow, wrapper } = mountWithConfig({});
    wrapper.find(`select[name="${PROJECTION_PATH}"]`).simulate('change', {
      target: { name: PROJECTION_PATH, value: 'EPSG:3031', type: 'select-one', dataset: {} }
    });
    sinon.assert.calledWith(workflow.update, { [PROJECTION_PATH]: 'EPSG:3031' });
  });
});

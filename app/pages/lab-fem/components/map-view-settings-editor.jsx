import React, { useState } from 'react';
import AutoSave from '../../../components/auto-save.coffee';
import handleInputChange from '../../../lib/handle-input-change.js';

const CONFIG = 'configuration.subject_viewer_config';
const DEFAULT_PROJECTION = 'EPSG:3857';
const EDGES = ['West', 'South', 'East', 'North'];
// Each placeholder shows what the classifier does when the field is left blank.
const ZOOMS = [
  { key: 'zoom', label: 'Opening', placeholder: 'fit' },
  { key: 'minZoom', label: 'Min', placeholder: 'fit' },
  { key: 'maxZoom', label: 'Max', placeholder: '28' }
];
const CONTROLS = [
  { key: 'units', label: 'Unit choice' },
  { key: 'coordinateSearch', label: 'Coordinate search' }
];
const PANEL_LABELS = [
  { key: 'map', label: 'Panel label 1', placeholder: 'Map' },
  { key: 'image', label: 'Panel label 2', placeholder: 'Image' }
];

export default function MapViewSettingsEditor({ workflow = null }) {
  const handleChange = handleInputChange.bind(workflow);
  const config = workflow.configuration?.subject_viewer_config ?? {};
  const view = config.view ?? {};
  const controls = config.controls ?? {};
  const panelLabels = config.panel_labels ?? {};
  const [box, setBox] = useState(() => EDGES.map((edge, index) => String(view.bbox?.[index] ?? '')));

  // A blank number field saves null, so the classifier falls back to its default.
  function handleNumberChange(e) {
    const { name, value } = e.target;
    const number = value === '' ? null : Number(value);
    workflow.update({ [name]: Number.isFinite(number) ? number : null });
  }

  function handleTextChange(e) {
    const { name, value } = e.target;
    workflow.update({ [name]: value === '' ? null : value });
  }

  // The box is saved whole: all four edges, or none.
  function handleEdgeChange(index, value) {
    const next = box.map((edge, i) => (i === index ? value : edge));
    setBox(next);
    if (next.every(edge => edge === '')) {
      workflow.update({ [`${CONFIG}.view.bbox`]: null });
    } else if (next.every(edge => edge !== '' && Number.isFinite(Number(edge)))) {
      workflow.update({ [`${CONFIG}.view.bbox`]: next.map(Number) });
    }
  }

  return (
    <div className="workflow-map-view-settings-editor">
      <AutoSave resource={workflow}>
        <label>
          <span className="form-label">Map projection</span>
          <br />
          <small className="form-help">Choose the projection the map is drawn in. Projects near the South Pole need the polar projection.</small>
          <br />
          <select
            name={`${CONFIG}.view.projection`}
            value={view.projection || DEFAULT_PROJECTION}
            onChange={handleChange}
          >
            <option value="EPSG:3857">Web Mercator (EPSG:3857)</option>
            <option value="EPSG:3031">Antarctic Polar Stereographic (EPSG:3031)</option>
          </select>
        </label>
      </AutoSave>
      <hr />
      <span className="form-label">Map opening view</span>
      <br />
      <small className="form-help">Choose how the map opens for volunteers. A field left blank keeps the default shown in it.</small>
      <div className="workflow-map-view-setting">
        <strong>Opening box</strong>{' '}
        <small>(the bounding box the map opens on and keeps volunteers within, in longitude and latitude; fill in all four, or leave all four blank to open on each subject)</small>
        <AutoSave resource={workflow}>
          <div className="workflow-map-view-fields">
            {EDGES.map((edge, index) => (
              <label key={edge}>
                {edge}{' '}
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  style={{ width: '8ch' }}
                  data-edge={edge.toLowerCase()}
                  value={box[index]}
                  onChange={e => handleEdgeChange(index, e.target.value)}
                />
              </label>
            ))}
          </div>
        </AutoSave>
      </div>
      <div className="workflow-map-view-setting">
        <strong>Zoom</strong>{' '}
        <small>(0 is the whole world, 28 is the closest; Min and Max limit how far volunteers can zoom out and in)</small>
        <AutoSave resource={workflow}>
          <div className="workflow-map-view-fields">
            {ZOOMS.map(({ key, label, placeholder }) => (
              <label key={key}>
                {label}{' '}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={28}
                  step={1}
                  placeholder={placeholder}
                  style={{ width: '6ch' }}
                  name={`${CONFIG}.view.${key}`}
                  value={view[key] ?? ''}
                  onChange={handleNumberChange}
                />
              </label>
            ))}
          </div>
        </AutoSave>
      </div>
      <div className="workflow-map-view-setting">
        <strong>Rotation</strong>{' '}
        <small>(degrees clockwise; 0 is north up)</small>
        <AutoSave resource={workflow}>
          <div className="workflow-map-view-fields">
            <label>
              Degrees{' '}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={359}
                step={1}
                placeholder="0"
                style={{ width: '6ch' }}
                name={`${CONFIG}.view.rotation`}
                value={view.rotation ?? ''}
                onChange={handleNumberChange}
              />
            </label>
          </div>
        </AutoSave>
      </div>
      <hr />
      <span className="form-label">Map controls</span>
      <br />
      <small className="form-help">Uncheck a control to hide it from volunteers.</small>
      <AutoSave resource={workflow}>
        {CONTROLS.map(({ key, label }) => (
          <div key={key}>
            <label>
              <input
                type="checkbox"
                name={`${CONFIG}.controls.${key}`}
                checked={controls[key] !== false}
                onChange={handleChange}
              />
              {' '}{label}
            </label>
          </div>
        ))}
      </AutoSave>
      <hr />
      <span className="form-label">Panel labels</span>
      <br />
      <small className="form-help">Name the two panels volunteers see when a subject shows an image beside the map. A field left blank keeps the default shown in it.</small>
      <AutoSave resource={workflow}>
        <div className="workflow-map-view-fields">
          {PANEL_LABELS.map(({ key, label, placeholder }) => (
            <label key={key}>
              {label}{' '}
              <input
                type="text"
                placeholder={placeholder}
                name={`${CONFIG}.panel_labels.${key}`}
                value={panelLabels[key] ?? ''}
                onChange={handleTextChange}
              />
            </label>
          ))}
        </div>
      </AutoSave>
    </div>
  );
}

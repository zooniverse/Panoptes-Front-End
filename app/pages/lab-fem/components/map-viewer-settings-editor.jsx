import React from 'react';
import AutoSave from '../../../components/auto-save.coffee';
import handleInputChange from '../../../lib/handle-input-change.js';

const CONFIG = 'configuration.subject_viewer_config';
const UNITS = ['meters', 'kilometers', 'feet', 'miles', 'nautical miles'];
const ZOOMS = [
  { key: 'zoom', label: 'Start zoom', help: 'Leave blank to fit the map to each subject.' },
  { key: 'minZoom', label: 'Furthest out (min zoom)', help: 'Leave blank to stop at the whole subject.' },
  { key: 'maxZoom', label: 'Closest in (max zoom)', help: 'Leave blank for 28.' },
  { key: 'maxFitZoom', label: 'Closest fit to a subject', help: 'How close "fit to the subject" may go. Leave blank for 12.' }
];
const CONTROLS = [
  { key: 'units', label: 'Units list' },
  { key: 'coordinateSearch', label: 'Coordinate search' },
  { key: 'measure', label: 'Measure tool' }
];

export default function MapViewerSettingsEditor({ workflow = null }) {
  const handleChange = handleInputChange.bind(workflow);
  const config = workflow.configuration?.subject_viewer_config ?? {};
  const view = config.view ?? {};
  const controls = config.controls ?? {};
  const paneLabels = config.pane_labels ?? {};

  // A blank number field saves null, so the classifier falls back to its own setting.
  function handleNumberChange(e) {
    const { name, value } = e.target;
    const number = value === '' ? null : Number(value);
    workflow.update({ [name]: Number.isFinite(number) ? number : null });
  }

  return (
    <div className="workflow-map-viewer-settings-editor">
      <AutoSave resource={workflow}>
        <span className="form-label">Map zoom</span>
        <br />
        {ZOOMS.map(({ key, label, help }) => (
          <div key={key} className="workflow-map-viewer-setting">
            <label>
              {label}{' '}
              <input
                type="number"
                className="standard-input"
                min={0}
                max={28}
                step={1}
                name={`${CONFIG}.view.${key}`}
                value={view[key] ?? ''}
                onChange={handleNumberChange}
              />
            </label>
            <br />
            <small className="form-help">{help}</small>
          </div>
        ))}
      </AutoSave>
      <br />
      <AutoSave resource={workflow}>
        <span className="form-label">Map controls</span>
        <br />
        <small className="form-help">Untick a control to hide it from volunteers.</small>
        {CONTROLS.map(({ key, label }) => (
          <div key={key} className="workflow-map-viewer-setting">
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
        <div className="workflow-map-viewer-setting">
          <label>
            Starting unit{' '}
            <select
              name={`${CONFIG}.controls.defaultUnit`}
              value={UNITS.includes(controls.defaultUnit) ? controls.defaultUnit : 'meters'}
              onChange={handleChange}
            >
              {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </label>
        </div>
      </AutoSave>
      <br />
      <AutoSave resource={workflow}>
        <span className="form-label">Map and photo panes</span>
        <br />
        <small className="form-help">Labels sit in the top left of each pane. Leave one blank for no label.</small>
        <div className="workflow-map-viewer-setting">
          <label>
            Map label{' '}
            <input
              type="text"
              className="standard-input"
              name={`${CONFIG}.pane_labels.map`}
              value={paneLabels.map ?? ''}
              onChange={handleChange}
            />
          </label>
        </div>
        <div className="workflow-map-viewer-setting">
          <label>
            Photo label{' '}
            <input
              type="text"
              className="standard-input"
              name={`${CONFIG}.pane_labels.photo`}
              value={paneLabels.photo ?? ''}
              onChange={handleChange}
            />
          </label>
        </div>
        <div className="workflow-map-viewer-setting">
          <label>
            Map share of the width, in percent{' '}
            <input
              type="number"
              className="standard-input"
              min={25}
              max={75}
              step={5}
              placeholder="50"
              name={`${CONFIG}.split`}
              value={config.split ?? ''}
              onChange={handleNumberChange}
            />
          </label>
          <br />
          <small className="form-help">Where the divider starts for each subject, from 25 to 75. Volunteers can drag it. Leave blank for 50.</small>
        </div>
      </AutoSave>
    </div>
  );
}

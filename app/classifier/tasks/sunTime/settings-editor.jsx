import PropTypes from 'prop-types';
import React from 'react';
import AutoSave from '../../../components/auto-save.coffee';
import handleInputChange from '../../../lib/handle-input-change.js';

const DEFAULT_CLOCK = 'utc';

function timeZones(clock) {
  const zones = Intl.supportedValuesOf?.('timeZone') ?? [];
  const isListed = [DEFAULT_CLOCK, 'solar', ...zones].includes(clock);
  return isListed ? zones : [clock, ...zones];
}

export default function SunTimeSettingsEditor({ task, taskPrefix, workflow }) {
  const handleChange = handleInputChange.bind(workflow);
  const clock = task.clock || DEFAULT_CLOCK;

  return (
    <div className="workflow-sun-time-settings-editor">
      <AutoSave resource={workflow}>
        <label>
          <span className="form-label">Clock</span>
          <br />
          <small className="form-help">Choose the clock the time slider counts in.</small>
          <br />
          <select name={`${taskPrefix}.clock`} value={clock} onChange={handleChange}>
            <option value="utc">UTC</option>
            <option value="solar">Solar time (12:00 pm is when the sun is highest)</option>
            {timeZones(clock).map(zone => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
        </label>
      </AutoSave>
      <br />
      <label className="pill-button">
        <AutoSave resource={workflow}>
          <input type="checkbox" name={`${taskPrefix}.preview`} checked={!!task.preview} onChange={handleChange} />{' '}
          Preview photo on map
        </AutoSave>
      </label>
      <br />
      <small className="form-help">Lets the volunteer lay the photo over the map, where an earlier workflow placed it.</small>
    </div>
  );
}

SunTimeSettingsEditor.propTypes = {
  task: PropTypes.shape({
    clock: PropTypes.string,
    preview: PropTypes.bool
  }).isRequired,
  taskPrefix: PropTypes.string.isRequired,
  workflow: PropTypes.object.isRequired
};

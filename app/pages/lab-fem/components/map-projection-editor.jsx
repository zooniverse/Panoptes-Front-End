import React from 'react';
import AutoSave from '../../../components/auto-save.coffee';
import handleInputChange from '../../../lib/handle-input-change.js';

const PROJECTION_PATH = 'configuration.subject_viewer_config.projection';
const DEFAULT_PROJECTION = 'EPSG:3857';

export default function MapProjectionEditor({ workflow = null }) {
  const handleChange = handleInputChange.bind(workflow);
  const projection = workflow.configuration?.subject_viewer_config?.projection || DEFAULT_PROJECTION;

  return (
    <div className="workflow-map-projection-editor">
      <AutoSave resource={workflow}>
        <label>
          <span className="form-label">Map projection</span>
          <br />
          <small className="form-help">Choose the projection the map is drawn in. Polar projects read best in a polar projection.</small>
          <br />
          <select name={PROJECTION_PATH} value={projection} onChange={handleChange}>
            <option value="EPSG:3857">Web Mercator (EPSG:3857)</option>
            <option value="EPSG:3031">Antarctic Polar Stereographic (EPSG:3031)</option>
          </select>
        </label>
      </AutoSave>
    </div>
  );
}

import PropTypes from "prop-types";
import React from "react";
import GenericTaskEditor from "../generic-editor";

export default class SunTimeTask extends React.Component {
  render() {
    return <div>This is a placeholder for the Time of day Task, which is only visible in the FEM Classifier</div>;
  }
}

SunTimeTask.Editor = GenericTaskEditor;

SunTimeTask.getDefaultTask = () => ({
  clock: "utc",
  help: "",
  instruction: "Explain how to match the time of day",
  preview: false,
  type: "sunTime",
});

SunTimeTask.getTaskText = (task) => task.instruction;

SunTimeTask.getDefaultAnnotation = () => ({ value: null });

SunTimeTask.defaultProps = {
  task: {
    clock: "utc",
    help: "",
    instruction: "Explain how to match the time of day",
    preview: false,
    required: false,
    type: "sunTime",
  },
  workflow: {
    tasks: [],
  },
};

SunTimeTask.propTypes = {
  task: PropTypes.shape({
    clock: PropTypes.string,
    help: PropTypes.string,
    instruction: PropTypes.string,
    preview: PropTypes.bool,
    required: PropTypes.bool,
    type: PropTypes.string,
  })
};

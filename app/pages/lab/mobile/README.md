# Mobile Section

This section manages whether a Task (and therefore its parent Worklow) is compatible with the Zooniverse Mobile App.

It has two functions:

1. it checks whether the currently selected Task passes all the mobile-friendliness checks. (Note: this component only renders if the selected Task is in a whitelist of mobile-friendly Task types.)
2. if all checks pass for the Task pass, it allows the Workflow to be set as mobile-friendly. (i.e. `workflow.mobile_friendly = true`)

See Dev Notes for a major problem with this.

## Dev Notes

Prior to Dec 2026, the `<MobileSection>` was a component that sat exclusively in the `<TaskEditor>`. This was actually a bit of a conundrum, because the _toggle_ for setting whether a workflow is mobile friendly is (obviously) done at the Workflow level, but the _checks_ are done at the Task level. Nonetheless, this conundrum can be fully ignored if, and only if, the Workflow has _only_ one Task.

In Dec 2026, (PFE [PR 7533](https://github.com/zooniverse/Panoptes-Front-End/pull/7533), [issue 7499](https://github.com/zooniverse/Panoptes-Front-End/issues/7499)) we're removing the "Workflow can only have one Task" validation check, which means this component now needs a major rework.

**How To: To Add, Edit, or Remove Checks for Mobile-Friendly Task**

Check out `mobile-validations.js`.

The list of supported Tasks, and the checks that each task must pass, are listed in `taskValidatorFunctions` and `VALID_TASK_TYPES_FOR_MOBILE`. Also, the strings are in `MOBILE_VALIDATION_STRINGS`. For example:

```
export const VALID_TASK_TYPES_FOR_MOBILE = ['single']
export const MOBILE_VALIDATION_STRINGS = {
  taskValidations: {
    taskQuestionNotTooLong: 'Question has less than 200 characters',
  }
}

function taskQuestionNotTooLong ({ task }) {
  return task.question.length < 200 ? ValidationValue.pass : ValidationValue.fail
} 

export const taskValidatorFunctions = {
  'single': {
    taskQuestionNotTooLong,
  }
}
```

In this example...

1. only Single-Answer Question Task types are supported.
2. the Single-Answer Question Task type has 1x mobile-friendliness check, and that's a test to see if the question length is shorter than 200 characters.

If you want to add a new Task type, add a new entry to taskValidatorFunctions, VALID_TASK_TYPES_FOR_MOBILE, and MOBILE_VALIDATION_STRINGS.taskValidations.

If you want to add a new mobile-friendliness check, then add a testing function to taskValidatorFunctions[YOUR_TASK_TYPE_HERE]

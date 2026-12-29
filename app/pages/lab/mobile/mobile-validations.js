import reduce from 'lodash/reduce'

export const ValidationValue = {
  pass: 'pass',
  fail: 'fail',
  warning: 'warning'
}

export const convertBooleanToValidation = (bool, asWarning = false) => {
  const failValidation = asWarning ? ValidationValue.warning : ValidationValue.fail
  return bool ? ValidationValue.pass : failValidation
}

export const VALID_QUESTION_LENGTH = 200
export const VALID_TASK_TYPES_FOR_MOBILE = ['single', 'multiple', 'drawing', 'textFromSubject']
export const MARKDOWN_IMAGE = /!\[[^\]]*](:?\([^)]*\)|\[[^\]]*])/g

/*
This checks the entire workflow to see if it's mobile friendly.

- It does two things:
  - It performs workflow-specific checks (e.g. "does this workflow use grouped
    subjects?"
  - It runs the task-specific checks on EVERY Task in the workflow, and then
    gets a summary.
- The final 'pass'/'warning'/'fail' value of _aggregated checks_ depends on the
  "worst" value of any individual check. For example, the "output.taskStatus"
  aggregates the validation results of all Tasks. If ANY of the Tasks fail ANY
  of their checks, then this will be a 'fail'.

Input:
- Object with the following members:
  - `project`: Zooniverse Project resource.
  - `workflow`: Zooniverse Workflow resource.

Output:
- Object with the following members:
  - `tasksValidations`: (array of objects) validations for ALL tasks.
    e.g. [ { taskKey: 'T1', status: 'pass', message: '' },
           { taskKey: 'T2', status: 'fail', message: 'invalidType' } ]
  - `tasksStatus`: (string) Do ALL Tasks pass checks? 'pass'/'warning'/'fail'
  - `workflowValidations`: (object) Validations specific to workflow settings
    only. e.g. { testName: 'pass'/'warning'/'fail' }
  - `workflowStatus`: (string) Does the Workflow pass checks? (Not inclusive of
    individual task checks.) 'pass'/'warning'/'fail'
  - overallStatus: (string) Do the Workflow-specific checks AND does every Task
    checks pass? 'pass'/'warning'/'fail'
 */
export function checkWorkflowOverview ({ project, workflow }) {
  const { pass, warning, fail } = ValidationValue

  const workflowValidations = Object.entries(workflowValidatorFunctions).reduce((validationObj, [name, fn]) => {
    validationObj[name] = fn({ project, workflow })
    return validationObj
  }, {})

  const workflowStatus =
    Object.values(workflowValidations).some(t => t === fail) ? fail
    : Object.values(workflowValidations).some(t => t === warning) ? warning
    : pass

  const tasksValidations = checkEveryTaskInWorkflow({ project, workflow })

  const tasksStatus =  
    Object.values(tasksValidations).some(t => t.status === fail) ? fail
    : Object.values(tasksValidations).some(t => t.status === warning) ? warning
    : pass

  const overallStatus =
    (workflowStatus === fail || tasksStatus === fail) ? fail
    : (workflowStatus === warning || tasksStatus === warning) ? warning
    : pass
  
  return {
    tasksValidations,  // Validations for ALL tasks.
    tasksStatus,  // Do ALL Tasks pass checks? 'pass'/'warning'/'fail'
    workflowValidations,  // Validations specific to workflow settings only. Object: { testName: 'pass'/'warning'/'fail' }
    workflowStatus,  // Does the Workflow pass checks? (Not inclusive of individual task checks.) 'pass'/'warning'/'fail'
    overallStatus,  // Combine the Tasks Status and Workflow Status. 'pass'/'warning'/'fail' 
  }
}

/*
This creates an overview for every task in this Workflow.
This returns an array with entries like...
[ { taskKey: 'T1', status: 'pass', message: '' },
  { taskKey: 'T2', status: 'fail', message: 'invalidType' } ]
 */
function checkEveryTaskInWorkflow ({ workflow, project }) {
  const { tasks } = workflow

  const tasksValidations = Object.entries(tasks).map(([taskKey, taskBody]) => {

    // First check: is this Task type even supported?
    if (!VALID_TASK_TYPES_FOR_MOBILE.includes(taskBody?.type)) {
      return {
        taskKey,
        status: convertBooleanToValidation(false),
        message: 'invalidType'
      }

    // Second check: run a comprehensive mobile-friendly check for every supported Task. 
    } else {
      const taskValidations = reduce(taskValidatorFunctions[taskBody.type], (validationObj, fn, key) => {
        validationObj[key] = fn({ workflow, project, task: taskBody })
        return validationObj
      }, {})

      const status =  
        Object.values(taskValidations).some(v => v === ValidationValue.fail) ? ValidationValue.fail
        : Object.values(taskValidations).some(v => v === ValidationValue.warning) ? ValidationValue.warning
        : ValidationValue.pass
      const message =  ''

      return {
        taskKey,
        status,
        message
      }
    }
  })

  return tasksValidations
}

function taskQuestionNotTooLong({ task }) {
  const { question } = task
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (question) {
  //   const matchArray = question.match(MARKDOWN_IMAGE)
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       question = question.replace(imageLink, '')
  //     })
  //   }
  // }
  return convertBooleanToValidation(question ? question.length < VALID_QUESTION_LENGTH : false)
}

// A drawing task has task.instruction, instead of task.question, as the property edited in the "Main Text" input in the drawing task editor
function taskInstructionNotTooLong({ task }) {
  const { instruction } = task
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (instruction) {
  //   const matchArray = instruction.match(MARKDOWN_IMAGE)
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       instruction = instruction.replace(imageLink, '')
  //     })
  //   }
  // }
  return convertBooleanToValidation(instruction ? instruction.length < VALID_QUESTION_LENGTH : false)
}

function taskFeedbackDisabled({ task }) {
  return convertBooleanToValidation(!task.feedback || !task.feedback.enabled)
}

function workflowDoesNotUseGroupedSubjectSelection({ workflow }) {
  return convertBooleanToValidation(!workflow.grouped)
}

function workflowQuestionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false)
  if (task.question) {
    const matchArray = task.question.match(MARKDOWN_IMAGE)
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true)
  }

  return validation
}

function workflowInstructionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false)
  if (task.instruction) {
    const matchArray = task.instruction.match(MARKDOWN_IMAGE)
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true)
  }

  return validation
}

function drawingToolTypeIsValid({ task }) {
  let validationBool = false
  if (task.tools[0]) {
    validationBool = task.tools[0].type === 'rectangle'
  }
  return convertBooleanToValidation(validationBool)
}

function drawingTaskHasOneTool({ task }) {
  return convertBooleanToValidation(task.tools.length === 1)
}

function drawingTaskHasNoSubtasks({ task }) {
  const toolHasSubtasks = task.tools.reduce((hasSubtasks, tool) => {
    return hasSubtasks || tool.details.length > 0
  }, false)

  return convertBooleanToValidation(!toolHasSubtasks)
}

/*
Collection of test functions for the overall Workflow.
If you update this, please also update WORKFLOW_VALIDATION_STRINGS.
 */
const workflowValidatorFunctions = {
  workflowDoesNotUseGroupedSubjectSelection,
}

/*
Collection of test functions for individual Tasks, organised by Task types.
If you update this, please also update TASK_VALIDATION_STRINGS and
VALID_TASK_TYPES_FOR_MOBILE
 */
export const taskValidatorFunctions = {
  single: {
    taskQuestionNotTooLong,
    workflowQuestionHasOneOrLessImages,
  },
  multiple: {
    taskQuestionNotTooLong,
    workflowQuestionHasOneOrLessImages,
  },
  drawing: {
    taskInstructionNotTooLong,
    taskFeedbackDisabled,
    drawingToolTypeIsValid,
    drawingTaskHasOneTool,
    drawingTaskHasNoSubtasks,
    workflowInstructionHasOneOrLessImages,
  },
  textFromSubject: {
    taskInstructionNotTooLong,
  }
}

export const TASK_INFO_STRINGS = {
  single: 'If you have a Yes/No Question Task, we recommend listing Yes as the first option so that it appears on the right (based on expectation around swipe design across mobile apps).'
}

export const TASK_VALIDATION_STRINGS = {
  taskQuestionNotTooLong: 'Question has less than 200 characters',
  taskInstructionNotTooLong: 'Instruction has less than 200 characters',
  workflowNotTooManyShortcuts: 'Has less than three shortcuts',
  workflowDoesNotContainShortcuts: 'Has no shortcuts',
  taskFeedbackDisabled: 'Cannot provide feedback',
  workflowQuestionHasOneOrLessImages: 'Task question has no more than one image',
  workflowInstructionHasOneOrLessImages: 'Task instruction has no more than one image',
  drawingToolTypeIsValid: 'Drawing tool must be a rectangle tool',
  drawingTaskHasOneTool: 'Drawing task must have only 1 tool',
  drawingTaskHasNoSubtasks: 'Drawing tool must not have any subtasks',
}

export const WORKFLOW_VALIDATION_STRINGS = {
  workflowDoesNotUseGroupedSubjectSelection: 'Workflow does not use grouped subject selection',
}

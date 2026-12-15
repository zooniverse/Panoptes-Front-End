import every from 'lodash/every';
import reduce from 'lodash/reduce';

export const ValidationValue = {
  pass: 'pass',
  fail: 'fail',
  warning: 'warning'
};

export const convertBooleanToValidation = (bool, asWarning = false) => {
  const failValidation = asWarning ? ValidationValue.warning : ValidationValue.fail;
  return bool ? ValidationValue.pass : failValidation;
};

export const VALID_QUESTION_LENGTH = 200;
export const VALID_TASK_TYPES_FOR_MOBILE = ['single', 'multiple', 'drawing', 'textFromSubject'];
export const MARKDOWN_IMAGE = /!\[[^\]]*](:?\([^)]*\)|\[[^\]]*])/g;

function taskQuestionNotTooLong({ task }) {
  const { question } = task;
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (question) {
  //   const matchArray = question.match(MARKDOWN_IMAGE);
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       question = question.replace(imageLink, '');
  //     });
  //   }
  // }
  return convertBooleanToValidation(question ? question.length < VALID_QUESTION_LENGTH : false);
}

// A drawing task has task.instruction, instead of task.question, as the property edited in the "Main Text" input in the drawing task editor
function taskInstructionNotTooLong({ task }) {
  const { instruction } = task;
  // TODO: Code to remove markdown images from character count. Change must be made in mobile app checks before addition (see zooniverse/mobile/issues/253).
  // if (instruction) {
  //   const matchArray = instruction.match(MARKDOWN_IMAGE);
  //   if (matchArray) {
  //     matchArray.map((imageLink) => {
  //       instruction = instruction.replace(imageLink, '');
  //     });
  //   }
  // }
  return convertBooleanToValidation(instruction ? instruction.length < VALID_QUESTION_LENGTH : false);
}

function taskFeedbackDisabled({ task }) {
  return convertBooleanToValidation(!task.feedback || !task.feedback.enabled);
}

function workflowOnlyHasCompatibleTasks({ workflow, project }) {
  const tasks = workflow.tasks;

  // Let's create an overview for every task in this Workflow.
  // This returns an array with entries like...
  // [ { taskKey: 'T1', status: 'pass', message: '' },
  //   { taskKey: 'T2', status: 'fail', message: 'invalidType' } ]
  const tasksOverview = Object.entries(tasks).map(([taskKey, taskBody]) => {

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
        // DO NOT RUN workflowOnlyHasCompatibleTasks() obviously!
        // You'll have a recursive loop otherwise!
        if (key === 'workflowOnlyHasCompatibleTasks') { return validationObj }
        validationObj[key] = fn.call(this, { workflow, project, task: taskBody });
        return validationObj;
      }, {});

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

  console.log('+++ tasksOverview: ', tasksOverview);

  const overallStatus =  
        Object.values(tasksOverview).some(t => t.status === ValidationValue.fail) ? ValidationValue.fail
        : Object.values(tasksOverview).some(t => t.status === ValidationValue.warning) ? ValidationValue.warning
        : ValidationValue.pass

  return overallStatus;
}

function workflowDoesNotUseGroupedSubjectSelection({ workflow }) {
  return convertBooleanToValidation(!workflow.grouped);
}

function workflowQuestionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false);
  if (task.question) {
    const matchArray = task.question.match(MARKDOWN_IMAGE);
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true);
  }

  return validation;
}

function workflowInstructionHasOneOrLessImages({ task }) {
  let validation = convertBooleanToValidation(false);
  if (task.instruction) {
    const matchArray = task.instruction.match(MARKDOWN_IMAGE);
    validation = convertBooleanToValidation(matchArray ? matchArray.length < 2 : true, true);
  }

  return validation;
}

function drawingToolTypeIsValid({ task }) {
  let validationBool = false;
  if (task.tools[0]) {
    validationBool = task.tools[0].type === 'rectangle';
  }
  return convertBooleanToValidation(validationBool);
}

function drawingTaskHasOneTool({ task }) {
  return convertBooleanToValidation(task.tools.length === 1);
}

function drawingTaskHasNoSubtasks({ task }) {
  const toolHasSubtasks = task.tools.reduce((hasSubtasks, tool) => {
    return hasSubtasks || tool.details.length > 0;
  }, false);

  return convertBooleanToValidation(!toolHasSubtasks);
}

function questionTaskHasYesAnswerAsFirstAnswer() {
  return convertBooleanToValidation(true)
}

export const taskValidatorFunctions = {
  single: {
    taskQuestionNotTooLong,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowQuestionHasOneOrLessImages,
    questionTaskHasYesAnswerAsFirstAnswer,
    workflowOnlyHasCompatibleTasks,
  },
  multiple: {
    taskQuestionNotTooLong,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowQuestionHasOneOrLessImages,
    workflowOnlyHasCompatibleTasks,
  },
  drawing: {
    taskInstructionNotTooLong,
    taskFeedbackDisabled,
    drawingToolTypeIsValid,
    drawingTaskHasOneTool,
    drawingTaskHasNoSubtasks,
    workflowDoesNotUseGroupedSubjectSelection,
    workflowInstructionHasOneOrLessImages,
    workflowOnlyHasCompatibleTasks,
  },
  textFromSubject: {
    taskInstructionNotTooLong,
    workflowOnlyHasCompatibleTasks,
  }
};

export const MOBILE_VALIDATION_STRINGS = {
  taskValidations: {
    taskQuestionNotTooLong: 'Question has less than 200 characters',
    taskInstructionNotTooLong: 'Instruction has less than 200 characters',
    workflowNotTooManyShortcuts: 'Has less than three shortcuts',
    workflowDoesNotContainShortcuts: 'Has no shortcuts',
    workflowDoesNotUseGroupedSubjectSelection: 'Does not use grouped subject selection',
    taskFeedbackDisabled: 'Cannot provide feedback',
    workflowQuestionHasOneOrLessImages: 'Task question has no more than one image',
    workflowInstructionHasOneOrLessImages: 'Task instruction has no more than one image',
    workflowOnlyHasCompatibleTasks: '⁉️⁉️⁉️⁉️ DEBUG: Every other Task in this Workflow must be OK',
    drawingToolTypeIsValid: 'Drawing tool must be a rectangle tool',
    drawingTaskHasOneTool: 'Drawing task must have only 1 tool',
    drawingTaskHasNoSubtasks: 'Drawing tool must not have any subtasks',
    questionTaskHasYesAnswerAsFirstAnswer: 'If you have a Yes/No Question Task, we recommend listing Yes as the first option so that it appears on the right (based on expectation around swipe design across mobile apps).'
  }
}

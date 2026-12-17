/* eslint
  max-len: 0
  class-methods-use-this: 0
*/

import forOwn from 'lodash/forOwn';
import merge from 'lodash/merge';
import set from 'lodash/set';

class MockResource {
  constructor(...data) {
    data.forEach(obj => merge(this, obj));
    return this;
  }

  get() {
    return [];
  }

  update(data) {
    forOwn(data, (value, key) => set(this, key, value));
    return this;
  }

  save() {
    return new Promise(resolve => resolve(this));
  }
}

function project(extraData = {}) {
  return new MockResource({
    id: '123213',
    launch_approved: true,
    mobile_friendly: true
  }, extraData);
}

function task(extraData = {}) {
  return new MockResource({
    question: 'What is it?',
    type: 'single',
    answers: [
      { label: 'Yes' },
      { label: 'No' }
    ]
  }, extraData);
}

function workflow(extraData = {}) {
  return new MockResource({
    mobile_friendly: true,
    tasks: {
      T0: {
        type: 'single',
        question: 'What is it?',
        answers: [
          { label: 'Yes' },
          { label: 'No' }
        ]
      }
    }
  }, extraData);
}

const validationFixtures = {
  launchApprovedProject: {
    project: {
      launch_approved: false
    }
  },
  taskQuestionTooLong: {
    task: {
      question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla ut dui erat. Vivamus est nisl, accumsan non urna at, elementum tempor urna. Sed eget pulvinar eros. Nunc placerat metus bibendum lacus elementum, vitae sagittis mi tincidunt.'
    }
  },
  taskInstructionNotTooLong: {
    task: {
      instruction: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ],
      type: 'drawing'
    }
  },
  taskInstructionTooLong: {
    task: {
      instruction: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla ut dui erat. Vivamus est nisl, accumsan non urna at, elementum tempor urna. Sed eget pulvinar eros. Nunc placerat metus bibendum lacus elementum, vitae sagittis mi tincidunt.',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ],
      type: 'drawing'
    }
  },
  taskFeedbackEnabled: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ],
      feedback: {
        enabled: true
      }
    }
  },
  workflowFlipbookEnabled: {
    workflow: {
      configuration: {
        multi_image_mode: 'flipbook'
      }
    }
  },
  workflowHasMultipleTasks: {
    workflow: {
      tasks: {
        T1: {}
      }
    }
  },
  workflowTooManyShortcuts: {
    workflow: {
      tasks: {
        T1: {
          answers: [
            { label: 'Nothing here' },
            { label: 'Too many clouds' },
            { label: 'Too much water' }
          ],
          type: 'shortcut'
        }
      }
    },
    task: {
      unlinkedTask: 'T1'
    }
  },
  workflowDoesNotUseGroupedSubjectSelection: {
    workflow: {
      grouped: false
    }
  },
  workflowUsesGroupedSubjectSelection: {
    workflow: {
      grouped: true
    }
  },
  workflowHasValidDrawingTask: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ]
    }
  },
  workflowHasInvalidDrawingTask: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'point',
          details: []
        }
      ]
    }
  },
  drawingTaskHasOneTool: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'drawing',
          details: []
        }
      ]
    }
  },
  drawingTaskHasTwoTools: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'drawing',
          details: []
        },
        {
          type: 'point',
          details: []
        }
      ]
    }
  },
  drawingTaskHasNoSubtasks: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'drawing',
          details: []
        }
      ]
    }
  },
  drawingTaskHasSubtasks: {
    task: {
      type: 'drawing',
      tools: [
        {
          type: 'drawing',
          details: [{
            hasSubtasks: 'test'
          }]
        }
      ]
    }
  },
  questionHasOneImage: {
    task: {
      question: '![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg)'
    }
  },
  questionHasTwoImages: {
    task: {
      question: '![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg) ![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg)'
    }
  },
  instructionHasOneImage: {
    task: {
      instruction: '![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg)',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ],
      type: 'drawing'
    }
  },
  instructionHasTwoImages: {
    task: {
      instruction: '![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg) ![image.jpg](https://panoptes-uploads.zooniverse.org/staging/location.jpeg)',
      tools: [
        {
          type: 'rectangle',
          details: []
        }
      ],
      type: 'drawing'
    }
  }
};

export {
  MockResource,
  project,
  task,
  validationFixtures,
  workflow
};

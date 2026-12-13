export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];

export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];

export const TASK_TYPES = ['Bug', 'Feature', 'Improvement'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'priority', label: 'Highest Priority' },
  { value: 'dueDate', label: 'Earliest Due Date' },
  { value: 'oldest', label: 'Oldest First' },
];

export const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  type: 'All',
  sort: 'newest',
};

export const INITIAL_TASK_FORM = {
  title: '',
  description: '',
  status: 'To Do',
  priority: 'Medium',
  type: 'Bug',
  assignee: '',
  dueDate: '',
};

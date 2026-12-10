export const repositoryUrl = 'https://github.com/EdVenty/awesome-internships-asia';
const branch = 'main';
const programs = 'data/programs';

export const newProgramUrl = repositoryUrl + '/blob/' + branch + '/CONTRIBUTING.md';
export const editProgramUrl = id => repositoryUrl + '/edit/' + branch + '/' + programs + '/' + encodeURIComponent(id) + '.json';

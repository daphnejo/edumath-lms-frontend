import api from './axios';

const adminApi = {
  // Overview
  getOverview: () => api.get('/admin-panel/overview/'),

  // Users CRUD
  getUsers: (params) => api.get('/admin-panel/users/', { params }),
  createUser: (data) => api.post('/admin-panel/users/', data),
  updateUser: (id, data) => api.patch(`/admin-panel/users/${id}/`, data),
  deleteUser: (id) => api.delete(`/admin-panel/users/${id}/`),

  // Results
  getResults: (params) => api.get('/admin-panel/results/', { params }),
  deleteResult: (id) => api.delete(`/admin-panel/results-manage/${id}/`),

  // Content summary
  getContent: () => api.get('/admin-panel/content/'),

  // Courses CRUD
  getCourses: () => api.get('/admin-panel/courses/'),
  createCourse: (data) => api.post('/admin-panel/courses/', data),
  updateCourse: (id, data) => api.patch(`/admin-panel/courses/${id}/`, data),
  deleteCourse: (id) => api.delete(`/admin-panel/courses/${id}/`),

  // Modules CRUD
  getModules: () => api.get('/admin-panel/modules/'),
  createModule: (data) => api.post('/admin-panel/modules/', data),
  updateModule: (id, data) => api.patch(`/admin-panel/modules/${id}/`, data),
  deleteModule: (id) => api.delete(`/admin-panel/modules/${id}/`),

  // Topics CRUD
  getTopics: (params) => api.get('/admin-panel/topics/', { params }),
  createTopic: (data) => api.post('/admin-panel/topics/', data),
  updateTopic: (id, data) => api.patch(`/admin-panel/topics/${id}/`, data),
  deleteTopic: (id) => api.delete(`/admin-panel/topics/${id}/`),

  // Materials CRUD
  getMaterials: (params) => api.get('/admin-panel/materials/', { params }),
  createMaterial: (data) => api.post('/admin-panel/materials/', data),
  updateMaterial: (id, data) => api.patch(`/admin-panel/materials/${id}/`, data),
  deleteMaterial: (id) => api.delete(`/admin-panel/materials/${id}/`),
  uploadMaterialFile: (file, topicId) => {
    const formData = new FormData();
    formData.append('file', file);
    if (topicId) formData.append('topic_id', String(topicId));
    return api.post('/admin-panel/materials/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Questions & Answers CRUD
  getQuestions: (params) => api.get('/admin-panel/questions/', { params }),
  createQuestion: (data) => api.post('/admin-panel/questions/', data),
  updateQuestion: (id, data) => api.patch(`/admin-panel/questions/${id}/`, data),
  deleteQuestion: (id) => api.delete(`/admin-panel/questions/${id}/`),

  // Glossary CRUD
  getGlossary: (params) => api.get('/admin-panel/glossary/', { params }),
  createGlossary: (data) => api.post('/admin-panel/glossary/', data),
  updateGlossary: (id, data) => api.patch(`/admin-panel/glossary/${id}/`, data),
  deleteGlossary: (id) => api.delete(`/admin-panel/glossary/${id}/`),

  // References CRUD
  getReferences: (params) => api.get('/admin-panel/references/', { params }),
  createReference: (data) => api.post('/admin-panel/references/', data),
  updateReference: (id, data) => api.patch(`/admin-panel/references/${id}/`, data),
  deleteReference: (id) => api.delete(`/admin-panel/references/${id}/`),
};

export default adminApi;

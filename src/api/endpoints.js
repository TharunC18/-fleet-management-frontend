import api from './client'

// ---------------- Auth ----------------
export const login = (email, password) =>
  api.post('/api/auth/login', { email, password }).then((r) => r.data)

// ---------------- Dashboard ----------------
export const getDashboardSummary = () =>
  api.get('/api/dashboard/summary').then((r) => r.data)

// ---------------- Branches ----------------
export const listBranches = () =>
  api.get('/api/branches/').then((r) => r.data)

// ---------------- Master Data ----------------
export const listMasterData = (dataType) =>
  api.get(`/api/master-data/${dataType}`).then((r) => r.data)

export const listVehicleMakes = () =>
  api.get('/api/master-data/vehicle-makes/all').then((r) => r.data)

export const listVehicleModels = (makeId) =>
  api
    .get('/api/master-data/vehicle-models/all', { params: makeId ? { make_id: makeId } : {} })
    .then((r) => r.data)

export const listDepartments = () =>
  api.get('/api/master-data/departments/all').then((r) => r.data)

export const listDesignations = (departmentId) =>
  api
    .get('/api/master-data/designations/all', { params: departmentId ? { department_id: departmentId } : {} })
    .then((r) => r.data)

// ---------------- Drivers ----------------
export const listDrivers = (params = {}) =>
  api.get('/api/drivers/', { params }).then((r) => r.data)

export const createDriver = (payload) =>
  api.post('/api/drivers/', payload).then((r) => r.data)

export const updateDriver = (id, payload) =>
  api.put(`/api/drivers/${id}`, payload).then((r) => r.data)

export const deactivateDriver = (id) =>
  api.delete(`/api/drivers/${id}`).then((r) => r.data)

export const activateDriver = (id) =>
  api.patch(`/api/drivers/${id}/activate`).then((r) => r.data)

// ---------------- Vehicles ----------------
export const listVehicles = (params = {}) =>
  api.get('/api/vehicles/', { params }).then((r) => r.data)

export const createVehicle = (payload) =>
  api.post('/api/vehicles/', payload).then((r) => r.data)

export const updateVehicle = (id, payload) =>
  api.put(`/api/vehicles/${id}`, payload).then((r) => r.data)

export const deactivateVehicle = (id) =>
  api.delete(`/api/vehicles/${id}`).then((r) => r.data)

// ---------------- Suppliers ----------------
export const listSuppliers = (params = {}) =>
  api.get('/api/suppliers/', { params }).then((r) => r.data)

export const createSupplier = (payload) =>
  api.post('/api/suppliers/', payload).then((r) => r.data)

export const updateSupplier = (id, payload) =>
  api.put(`/api/suppliers/${id}`, payload).then((r) => r.data)

export const deactivateSupplier = (id) =>
  api.delete(`/api/suppliers/${id}`).then((r) => r.data)

// ---------------- Vehicle Assignment ----------------
export const listAssignments = (params = {}) =>
  api.get('/api/assignments/', { params }).then((r) => r.data)

export const createAssignment = (payload) =>
  api.post('/api/assignments/', payload).then((r) => r.data)

export const changeAssignmentStatus = (id, status) =>
  api.patch(`/api/assignments/${id}/status`, { status }).then((r) => r.data)

// ---------------- Staff ----------------
export const listStaff = (params = {}) =>
  api.get('/api/staff/', { params }).then((r) => r.data)

export const createStaff = (payload) =>
  api.post('/api/staff/', payload).then((r) => r.data)

export const updateStaff = (id, payload) =>
  api.put(`/api/staff/${id}`, payload).then((r) => r.data)

export const deactivateStaff = (id) =>
  api.delete(`/api/staff/${id}`).then((r) => r.data)

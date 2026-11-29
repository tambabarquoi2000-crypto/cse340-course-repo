import express from 'express';

import { showHomePage } from './controllers/index.js';
import { processNewOrganizationForm, showOrganizationPage, showNewOrganizationForm, showOrganizationDetailPage, organizationValidation, showEditOrganizationForm, processEditOrganization} from './controllers/organizations.js';
import { showProjectDeatailsPage, showProjectPage, showNewProjectForm, projectValidation, processNewProjectForm, showProjectEditForm, processEditProject } from './controllers/projects.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, showNewCategoryForm, showEditCategoryForm, processNewCategoryForm, processEditCategoryForm, categoryValidation } from './controllers/categories.js';
import { testErrorPage } from './controllers/errors.js';
import { validationResult } from 'express-validator';
import { processUserRegistrationForm, showUserRegistrationForm, validateRegisteration, showLogInForm, processLogInForm, processLogout, showDashboard, requireLogIn, requireRole, showUsersPage } from './controllers/user.js';
import { reconstructFieldPath } from 'express-validator/lib/field-selection.js';

const router = express.Router();


router.get('/', showHomePage);

router.get('/organizations', showOrganizationPage);

router.get('/projects', showProjectPage);

router.get('/categories', showCategoriesPage);

router.get('/organization/:id', showOrganizationDetailPage);

router.get('/project/:id', showProjectDeatailsPage);

router.get('/category/:id', showCategoryDetailsPage);

router.get('/test-error', testErrorPage);

router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);

router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);

router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);

router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganization);

router.get('/new-project', requireRole('admin'), showNewProjectForm);

router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm);

router.get('/assign-categories/:project_id', requireRole('admin'), showAssignCategoriesForm);

router.post('/assign-categories/:project_id', requireRole('admin'), processAssignCategoriesForm);

router.get('/edit-project/:id', requireRole('admin'), projectValidation, showProjectEditForm);

router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProject);

router.get('/new-category', requireRole('admin'), showNewCategoryForm);

router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm);

router.get('/edit-category/:category_id', requireRole('admin'), categoryValidation, showEditCategoryForm);

router.post('/edit-category/:category_id', requireRole('admin'), categoryValidation, processEditCategoryForm);

router.get('/register', showUserRegistrationForm);

router.post('/register', validateRegisteration, processUserRegistrationForm);

router.get('/login', showLogInForm);

router.post('/login', processLogInForm);

router.get('/logout', processLogout);

router.get('/dashboard', requireLogIn, showDashboard);

router.get('/users', requireLogIn, requireRole('admin'), showUsersPage);



export default router;

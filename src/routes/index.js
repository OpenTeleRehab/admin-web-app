import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';

import PageLayout from 'layout/layout';
import PrivateRoute from 'routes/privateRoute';
import DashboardPage from 'views/Dashboard';
import NotFoundPage from 'views/NotFound';
import AdminPage from 'views/Admin';
import TranslatorPage from 'views/Translator';
import CategoryPage from 'views/Category';
import Setting from 'views/Setting';
import AuditLog from 'views/AuditLog';
import ServiceSetupPage from 'views/ServiceSetup';
import CreateExercise from 'views/ServiceSetup/Exercise/create';
import CreateEducationMaterial from 'views/ServiceSetup/EducationMaterial/create';
import CreateQuestionnaire from 'views/ServiceSetup/Questionnaire/create';
import Therapist from 'views/Therapist';
import PhcWorker from 'views/PhcWorker';
import Patient from 'views/Patient';
import ProfilePage from 'views/Profile';
import FaqPage from 'views/Faq';
import TermConditionPage from 'views/TermCondition';
import PrivacyPolicyPage from 'views/PrivacyPolicy';

import * as ROUTES from 'variables/routes';
import { USER_ROLES, SETTING_ROLES, USER_GROUPS } from 'variables/user';
import ViewPatient from 'views/Patient/viewPatient';
import ViewTreatmentPlan from 'views/TreatmentPlan/detail';
import { useSelector } from 'react-redux';

const PRIVATE = 'private';
const PUBLIC = 'public';

const routes = [
  {
    title: 'dashboard',
    path: ROUTES.DASHBOARD,
    component: DashboardPage,
    type: PRIVATE,
    roles: [USER_ROLES.VIEW_DASHBOARD]
  },
  {
    title: 'admin',
    path: ROUTES.ADMIN,
    component: AdminPage,
    type: PRIVATE,
    roles: [
      USER_ROLES.MANAGE_ORGANIZATION_ADMIN,
      USER_ROLES.MANAGE_COUNTRY_ADMIN,
      USER_ROLES.MANAGE_CLINIC_ADMIN,
      USER_ROLES.MANAGE_REGIONAL_ADMIN
    ]
  },
  {
    title: 'translator',
    path: ROUTES.TRANSLATOR,
    component: TranslatorPage,
    type: PRIVATE,
    roles: [
      USER_ROLES.MANAGE_TRANSLATOR
    ]
  },
  {
    title: 'therapist',
    path: ROUTES.THERAPIST,
    component: Therapist,
    type: PRIVATE,
    roles: [USER_ROLES.MANAGE_THERAPIST, USER_ROLES.VIEW_THERAPIST_LIST]
  },
  {
    title: 'common.phc_worker',
    path: ROUTES.PHC_WORKER,
    component: PhcWorker,
    type: PRIVATE,
    roles: [USER_ROLES.MANAGE_PHC_WORKER, USER_ROLES.VIEW_PHC_WORKER_LIST]
  },
  {
    title: 'patient',
    path: ROUTES.PATIENT,
    component: Patient,
    type: PRIVATE,
    roles: [USER_ROLES.MANAGE_GLOBAL_PATIENT]
  },
  {
    title: 'patient.detail',
    path: ROUTES.VIEW_PATIENT_DETAIL,
    component: ViewPatient,
    type: PRIVATE
  },
  {
    title: 'treatment_plan.detail',
    path: ROUTES.VIEW_TREATMENT_PLAN_DETAIL,
    component: ViewTreatmentPlan,
    type: PRIVATE
  },
  {
    title: 'service_setup',
    path: ROUTES.SERVICE_SETUP,
    component: ServiceSetupPage,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_EXERCISE, USER_ROLES.TRANSLATE_EXERCISE, USER_ROLES.TRANSLATE_QUESTIONNAIRE, USER_ROLES.TRANSLATE_EDUCATIONAL_MATERIAL, USER_ROLES.VIEW_EXERCISE_LIST, USER_ROLES.VIEW_EDUCATIONAL_MATERIAL_LIST, USER_ROLES.VIEW_QUESTIONNAIRE_LIST]
  },
  {
    title: 'exercise.create',
    path: ROUTES.EXERCISE_CREATE,
    component: CreateExercise,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_EXERCISE]
  },
  {
    title: 'exercise.edit',
    path: ROUTES.EXERCISE_EDIT,
    component: CreateExercise,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_EXERCISE, USER_ROLES.TRANSLATE_EXERCISE]
  },
  {
    title: 'education_material.create',
    path: ROUTES.EDUCATION_MATERIAL_CREATE,
    component: CreateEducationMaterial,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_EDUCATIONAL_MATERIAL]
  },
  {
    title: 'education_material.edit',
    path: ROUTES.EDUCATION_MATERIAL_EDIT,
    component: CreateEducationMaterial,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_EDUCATIONAL_MATERIAL, USER_ROLES.TRANSLATE_EDUCATIONAL_MATERIAL]
  },
  {
    title: 'questionnaire.create',
    path: ROUTES.QUESTIONNAIRE_CREATE,
    component: CreateQuestionnaire,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_QUESTIONNAIRE]
  },
  {
    title: 'questionnaire.edit',
    path: ROUTES.QUESTIONNAIRE_EDIT,
    component: CreateQuestionnaire,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_QUESTIONNAIRE, USER_ROLES.TRANSLATE_QUESTIONNAIRE]
  },
  {
    title: 'category',
    path: ROUTES.CATEGORY,
    component: CategoryPage,
    type: PRIVATE,
    roles: [USER_ROLES.SETUP_CATEGORY, USER_ROLES.TRANSLATE_CATEGORY, USER_ROLES.VIEW_CATEGORY_LIST]
  },
  {
    title: 'setting',
    path: ROUTES.SETTING,
    component: Setting,
    type: PRIVATE,
    roles: SETTING_ROLES
  },
  {
    title: 'profile',
    path: ROUTES.PROFILE,
    component: ProfilePage,
    type: PRIVATE
  },
  {
    title: 'faq',
    path: ROUTES.FAQ,
    component: FaqPage,
    type: PRIVATE
  },
  {
    title: 'term-condition',
    path: ROUTES.TC,
    component: TermConditionPage,
    type: PRIVATE
  },
  {
    title: 'privacy-policy',
    path: ROUTES.PP,
    component: PrivacyPolicyPage,
    type: PRIVATE
  },
  {
    title: 'audit_logs',
    path: ROUTES.AUDIT_LOGS,
    component: AuditLog,
    type: PRIVATE
  },
  {
    title: 'not_found_page',
    path: '*',
    component: NotFoundPage,
    type: PUBLIC
  }
];

const RouteSwitch = () => {
  const { profile } = useSelector(state => state.auth);
  const routeComponents = routes.map(({ path, component, type, title, roles }, key) => {
    if (path === ROUTES.DASHBOARD && profile && profile.type === USER_GROUPS.SUPER_ADMIN) {
      return (
        <Route
          path={path}
          key="redirect-route"
          element={<PrivateRoute path={path}><Navigate to={ROUTES.ADMIN} replace /></PrivateRoute>}
        />
      );
    }

    const page = <PageLayout component={component} title={title} />;

    return type === PUBLIC ? (
      <Route path={path} key={key} element={page} />
    ) : (
      <Route path={path} key={key} element={<PrivateRoute path={path} roles={roles}>{page}</PrivateRoute>} />
    );
  });

  return (
    <Suspense fallback={<Spinner animation="border" />}>
      <Routes>
        {routeComponents}
      </Routes>
    </Suspense>
  );
};

export default RouteSwitch;

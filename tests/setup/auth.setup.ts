import { test as setup, expect } from '@playwright/test';
import path from 'path';

const ownerEmail = process.env.E2E_EMAIL;
const employeeEmail = process.env.E2E_EMPLOYEE_EMAIL;
const ownerPassword = process.env.E2E_PASSWORD;
const employeePassword = process.env.E2E_EMPLOYEE_PASSWORD;

if (!ownerEmail) throw new Error('E2E_EMAIL is not set');
if (!employeeEmail) throw new Error('E2E_EMPLOYEE_EMAIL is not set');
if (!ownerPassword) throw new Error('E2E_PASSWORD is not set');
if (!employeePassword) throw new Error('E2E_EMPLOYEE_PASSWORD is not set');

setup('authenticate as owner', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email address', { exact: true }).fill(ownerEmail);
    await page.getByLabel('Password', { exact: true }).fill(ownerPassword);

    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/dashboard');

    await page.context().storageState({ path: path.resolve(__dirname, '../../auth/owner.json') });
})

setup('authenticate as employee', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email address', { exact: true }).fill(employeeEmail);
    await page.getByLabel('Password', { exact: true }).fill(employeePassword);

    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL('/employee-dashboard');

    await page.context().storageState({ path: path.resolve(__dirname, '../../auth/employee.json') });
})
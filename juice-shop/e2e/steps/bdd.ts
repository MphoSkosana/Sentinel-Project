import { createBdd } from 'playwright-bdd'
import { test } from '../fixtures/test'

export const { Given, When, Then } = createBdd(test)

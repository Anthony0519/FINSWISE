/**
 * @swagger
 * tags:
 *   name: Budgets
 *   description: Endpoints for managing budgets
 */

/**
 * @swagger
 * /api/v1/budgets/create:
 *   post:
 *     summary: Create a new budget
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *               - amount
 *             properties:
 *               category:
 *                 type: string
 *                 enum: [Transport, Food, Fun & Entertainment, Housing, Utilities]
 *                 description: The budget category
 *               amount:
 *                 type: number
 *                 description: The budget amount
 *               notes:
 *                 type: string
 *                 description: Optional notes for the budget
 *     responses:
 *       201:
 *         description: Budget created successfully
 *       400:
 *         description: Invalid input
 */

/**
 * @swagger
 * /api/v1/budgets:
 *   get:
 *     summary: Get budgets for the current month
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of budgets for the current month
 */

/**
 * @swagger
 * /api/v1/budgets/by-id/{id}:
 *   get:
 *     summary: Get a single budget by ID with spent amount
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the budget
 *     responses:
 *       200:
 *         description: Budget found
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Budget not found
 */

/**
 * @swagger
 * /api/v1/budgets/{id}/update:
 *   put:
 *     summary: Update an existing budget
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the budget
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               category:
 *                 type: string
 *                 enum: [Transport, Food, Fun & Entertainment, Housing, Utilities]
 *               amount:
 *                 type: number
 *               notes:
 *                 type: string
 *               endDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Budget updated successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Budget not found
 */

/**
 * @swagger
 * /api/v1/budgets/{id}/delete:
 *   delete:
 *     summary: Delete a budget
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the budget
 *     responses:
 *       200:
 *         description: Budget deleted successfully
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Budget not found
 */

/**
 * @swagger
 * /api/v1/budgets/summary:
 *   get:
 *     summary: Get budget summary for the current month
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget summary retrieved
 */

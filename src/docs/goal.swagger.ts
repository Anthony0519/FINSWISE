/**
 * @swagger
 * tags:
 *   name: Goals
 *   description: Endpoints for managing savings and withdrawal goals
 */

/**
 * @swagger
 * /api/v1/goals:
 *   get:
 *     summary: Get all goals for authenticated user
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, completed, terminated]
 *         description: Filter by goal status (defaults to active)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number for pagination (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page (default 10)
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         description: Field to sort by (e.g., deadline, name)
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort order (asc or desc, default asc)
 *     responses:
 *       200:
 *         description: List of goals with progress and pagination info
 *       400:
 *         description: No goals found or invalid query parameters
 */

/**
 * @swagger
 * /api/v1/goals/by-id/{id}:
 *   get:
 *     summary: Get a single goal by ID
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the goal to retrieve
 *     responses:
 *       200:
 *         description: Goal found with calculated progress and days remaining
 *       400:
 *         description: Invalid goal ID
 *       404:
 *         description: Goal not found
 */

/**
 * @swagger
 * /api/v1/goals/create:
 *   post:
 *     summary: Create a new savings goal
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - targetAmount
 *               - MonthlytargetAmount
 *               - startDate
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the savings goal
 *               targetAmount:
 *                 type: number
 *                 description: Total amount to save
 *               MonthlytargetAmount:
 *                 type: number
 *                 description: Monthly savings target amount
 *               currentAmount:
 *                 type: number
 *                 description: Initial amount already saved (default 0)
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 description: When the goal starts (YYYY-MM-DD, e.g., "2025-06-01")
 *               deadline:
 *                 type: string
 *                 format: date-time
 *                 description: Optional deadline for goal completion (YYYY-MM-DD, e.g., "2025-06-01") automaticaly set to end of the current year if no deadline is provided
 *               category:
 *                 type: string
 *                 description: Category of the goal
 *               notes:
 *                 type: string
 *                 description: Optional notes for the goal
 *     responses:
 *       201:
 *         description: Goal created successfully with progress percentage
 *       400:
 *         description: Deadline in the past or invalid input
 */

/**
 * @swagger
 * /api/v1/goals/withdraw/{id}:
 *   post:
 *     summary: Withdraw funds from a goal
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the goal from which to withdraw
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transferPin
 *             properties:
 *               transferPin:
 *                 type: integer
 *                 format: int32
 *                 description: User’s 4‑digit transfer PIN
 *     responses:
 *       200:
 *         description: Withdrawal successful and notification created
 *       400:
 *         description: Invalid pin, no amount, or goal terminated
 *       401:
 *         description: Unauthorized or incorrect PIN
 *       404:
 *         description: Goal not found
 */

/**
 * @swagger
 * /api/v1/goals/summary:
 *   get:
 *     summary: Get goals summary including total targets and savings
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary of goals with total target and total saved
 *       400:
 *         description: No goals created yet
 */

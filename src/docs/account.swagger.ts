/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: Operations related to user virtual accounts and auto deductions
 */

/**
 * @swagger
 * /api/v1/users/accounts/create-dva:
 *   post:
 *     summary: Create a virtual bank account for the authenticated user
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Account created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     account:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         accountName:
 *                           type: string
 *                         bankName:
 *                           type: string
 *                         accountNumber:
 *                           type: string
 *                         Balance:
 *                           type: number
 *       400:
 *         description: User already has an account or error creating account
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/accounts/auto-deduct:
 *   post:
 *     summary: Initialize an auto deduction plan for the user
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - start_date
 *               - preferred_time
 *             properties:
 *               start_date:
 *                 type: string
 *                 format: date
 *                 description: Plan start date (YYYY-MM-DD, e.g., "2025-06-01")
 *               preferred_time:
 *                 type: string
 *                 description: Preferred daily charge time (HH:mm, e.g., "14:00")
 *     responses:
 *       201:
 *         description: Initialization process started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Initialization process started
 *                 data:
 *                   type: object
 *       400:
 *         description: Missing fields or initialization failed
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/accounts/deduction/{id}/toggle:
 *   patch:
 *     summary: Enable or disable an existing auto deduction plan
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: No body required; plan ID in path
 *     responses:
 *       200:
 *         description: Auto deduction plan status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/AutoDeduction'
 *       400:
 *         description: Invalid plan ID
 *       404:
 *         description: Auto deduction plan not found
 */

/**
 * @swagger
 * /api/v1/users/accounts/all-banks:
 *   get:
 *     summary: Retrieve a list of available banks and their code
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of banks fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Banks fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       400:
 *         description: Error fetching bank list
 */

/**
 * @swagger
 * /api/v1/users/accounts/resolve-account:
 *   get:
 *     summary: Pass bank code from the preferred bank and acct num to resolve bank account details
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: account_number
 *         required: true
 *         schema:
 *           type: string
 *         description: Account number to resolve
 *       - in: query
 *         name: bank_code
 *         required: true
 *         schema:
 *           type: string
 *         description: Bank code
 *     responses:
 *       200:
 *         description: Account resolved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Account resolved successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Missing or invalid parameters
 */

/**
 * @swagger
 * /api/v1/users/accounts/recipient/create:
 *   post:
 *     summary: Create a transfer recipient (beneficiary)
 *     tags: [Accounts]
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
 *               - account_number
 *               - bank_code
 *             properties:
 *               name:
 *                 type: string
 *               account_number:
 *                 type: string
 *               bank_code:
 *                 type: string
 *     responses:
 *       201:
 *         description: Transfer recipient created successfully
 *       400:
 *         description: Missing fields or creation failed
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/accounts/transfer:
 *   post:
 *     summary: Initialize a fund transfer to a saved recipient with their receipient code
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - recipient
 *               - reason
 *             properties:
 *               amount:
 *                 type: number
 *               recipient:
 *                 type: string
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Transaction initialized successfully
 *       400:
 *         description: Missing fields, insufficient balance, or initiation failed
 *       404:
 *         description: Recipient or account not found
 */

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication and user account management
 *   - name: Users
 *     description: User profile and settings
 */

/**
 * @swagger
 * /api/v1/users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Verification link sent to user's email
 *       400:
 *         description: User already exists or validation error
 */

/**
 * @swagger
 * /api/v1/users/login:
 *   post:
 *     summary: Login a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successful login
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /api/v1/users/email/verify/{token}:
 *   get:
 *     summary: Verify user's email
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification token
 *     responses:
 *       201:
 *         description: Verification successful
 *       400:
 *         description: Invalid or already verified token
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get the current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/profile/update:
 *   put:
 *     summary: Update the current user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               userName:
 *                 type: string
 *               DOB:
 *                 type: string
 *                 format: date
 *               country:
 *                 type: string
 *               state:
 *                 type: string
 *               city:
 *                 type: string
 *               address:
 *                 type: string
 *               postalCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/change-password:
 *   put:
 *     summary: Change the current user's password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid current password or unauthorized
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/create-pin:
 *   post:
 *     summary: Create a transfer PIN for the authenticated user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Numeric PIN to set for transfers (4 digits)
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pin
 *             properties:
 *               pin:
 *                 type: integer
 *                 format: int32
 *                 description: The new 4‑digit transfer PIN
 *                 example: 1234
 *     responses:
 *       200:
 *         description: Transfer PIN created successfully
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
 *                   example: Transfer pin created successful
 *       400:
 *         description: PIN cannot be empty and must be a number
 *       401:
 *         description: Authentication required or user already has a PIN
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/v1/users/change-pin:
 *   put:
 *     summary: Change the authenticated user’s transfer PIN
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Current and new PIN values
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPin
 *               - newPin
 *             properties:
 *               currentPin:
 *                 type: integer
 *                 format: int32
 *                 description: The user’s existing 4‑digit PIN
 *                 example: 1234
 *               newPin:
 *                 type: integer
 *                 format: int32
 *                 description: The new 4‑digit PIN to set
 *                 example: 5678
 *     responses:
 *       200:
 *         description: Transfer PIN updated successfully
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
 *                   example: transferPin updated successfully
 *       400:
 *         description: Missing fields or new PIN too short
 *       401:
 *         description: Unauthorized or incorrect current PIN
 *       404:
 *         description: User not found
 */


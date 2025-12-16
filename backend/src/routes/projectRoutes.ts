import { Router } from 'express';
import { ProjectController } from '../controllers/projectController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validateMiddleware';
import { createProjectSchema, updateProjectSchema } from '../schemas/projectSchema';

const router = Router();
const projectController = new ProjectController();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Projetos
 *   description: Gerenciamento de projetos
 */

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Cria um novo projeto
 *     tags: [Projetos]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Website Redesign"
 *               description:
 *                 type: string
 *                 example: "Overhaul of the corporate website with new branding."
 *     responses:
 *       201:
 *         description: Projeto criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                 name:
 *                   type: string
 *                   example: "Website Redesign"
 *                 description:
 *                   type: string
 *                   example: "Overhaul of the corporate website with new branding."
 *                 userId:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-05-20T10:00:00.000Z"
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-05-20T10:00:00.000Z"
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Name is required"
 *       401:
 *         description: Não autenticado (Token ausente ou inválido)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post('/', validate(createProjectSchema), projectController.create);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Lista todos os projetos
 *     tags: [Projetos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de projetos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                   name:
 *                     type: string
 *                     example: "Website Redesign"
 *                   description:
 *                     type: string
 *                     example: "Overhaul of the corporate website with new branding."
 *                   userId:
 *                     type: string
 *                     example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     example: "2024-05-20T10:00:00.000Z"
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get('/', projectController.getAll);

/**
 * @swagger
 * /projects/internal:
 *   get:
 *     summary: Busca ou cria o projeto interno do sistema
 *     tags: [Projetos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Projeto interno
 */
router.get('/internal', projectController.getInternal);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     summary: Busca um projeto pelo ID
 *     tags: [Projetos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do projeto
 *     responses:
 *       200:
 *         description: Detalhes do projeto
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                 name:
 *                   type: string
 *                   example: "Website Redesign"
 *                 description:
 *                   type: string
 *                   example: "Overhaul of the corporate website with new branding."
 *                 userId:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-05-20T10:00:00.000Z"
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       404:
 *         description: Projeto não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get('/:id', projectController.getOne);

/**
 * @swagger
 * /projects/{id}:
 *   put:
 *     summary: Atualiza um projeto
 *     tags: [Projetos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do projeto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Projeto atualizado
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Projeto não encontrado
 */
router.put('/:id', validate(updateProjectSchema), projectController.update);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     summary: Remove um projeto
 *     tags: [Projetos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do projeto
 *     responses:
 *       204:
 *         description: Projeto removido com sucesso
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Projeto não encontrado
 */
router.delete('/:id', projectController.delete);

export default router;

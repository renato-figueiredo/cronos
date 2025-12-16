import { Router } from 'express';
import { WorkdayController } from '../controllers/workdayController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const workdayController = new WorkdayController();

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Workdays
 *   description: Gerenciamento de dias de trabalho
 */

/**
 * @swagger
 * /workdays/start:
 *   post:
 *     summary: Iniciar um dia de trabalho
 *     tags: [Workdays]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               startTime:
 *                 type: string
 *                 format: date-time
 *                 description: Hora de início (opcional, padrão é agora)
 *     responses:
 *       201:
 *         description: Dia de trabalho iniciado com sucesso
 *       400:
 *         description: Erro de validação ou conflito de horário
 *       409:
 *         description: Já existe um dia de trabalho ativo
 */
router.post('/start', workdayController.startWorkday);

/**
 * @swagger
 * /workdays/end:
 *   post:
 *     summary: Finalizar o dia de trabalho ativo
 *     tags: [Workdays]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               endTime:
 *                 type: string
 *                 format: date-time
 *                 description: Hora de término (opcional, padrão é agora)
 *     responses:
 *       200:
 *         description: Dia de trabalho finalizado com sucesso
 *       404:
 *         description: Nenhum dia de trabalho ativo encontrado
 */
router.post('/end', workdayController.endWorkday);

/**
 * @swagger
 * /workdays/active:
 *   get:
 *     summary: Obter o dia de trabalho ativo atual
 *     tags: [Workdays]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Detalhes do dia de trabalho ativo
 *       204:
 *         description: Nenhum dia de trabalho ativo
 */
router.get('/active', workdayController.getActiveWorkday);

/**
 * @swagger
 * /workdays/date/{date}:
 *   get:
 *     summary: Listar dias de trabalho por data
 *     tags: [Workdays]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         required: true
 *         description: Data no formato YYYY-MM-DD
 *     responses:
 *       200:
 *         description: Lista de dias de trabalho na data especificada
 */
router.get('/date/:date', workdayController.getWorkdaysByDate);

/**
 * @swagger
 * /workdays/active:
 *   get:
 *     summary: Busca o dia de trabalho ativo do usuário
 *     tags: [Dias de Trabalho]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dia de trabalho ativo encontrado
 *       204:
 *         description: Nenhum dia de trabalho ativo
 */
router.get('/active', workdayController.getActiveWorkday);

export default router;

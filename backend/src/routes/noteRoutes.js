const express = require('express');
const authenticate = require('../middleware/authenticate');
const noteController = require('../controllers/noteController');

const router = express.Router();

router.use(authenticate);

router.get('/', noteController.list);
router.post('/', noteController.create);
router.get('/:id', noteController.get);
router.put('/:id', noteController.update);
router.delete('/:id', noteController.remove);

module.exports = router;
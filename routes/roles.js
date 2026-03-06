var express = require('express');
var router = express.Router();
let roleSchema = require('../schemas/roles');

// GET all roles (không lấy đã xoá mềm)
// GET /api/v1/roles
router.get('/', async function (req, res, next) {
    try {
        let data = await roleSchema.find({ isDeleted: false });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET role by ID
// GET /api/v1/roles/:id
router.get('/:id', async function (req, res, next) {
    try {
        let result = await roleSchema.findOne({ _id: req.params.id, isDeleted: false });
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "Role không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// CREATE role
// POST /api/v1/roles
router.post('/', async function (req, res, next) {
    try {
        let { name, description } = req.body;
        let newRole = new roleSchema({ name, description });
        let result = await newRole.save();
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// UPDATE role
// PUT /api/v1/roles/:id
router.put('/:id', async function (req, res, next) {
    try {
        let { name, description } = req.body;
        let result = await roleSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            { name, description },
            { new: true }
        );
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "Role không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// SOFT DELETE role
// DELETE /api/v1/roles/:id
router.delete('/:id', async function (req, res, next) {
    try {
        let result = await roleSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            { isDeleted: true },
            { new: true }
        );
        if (result) {
            res.status(200).send({ message: "Xoá mềm role thành công", data: result });
        } else {
            res.status(404).send({ message: "Role không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;

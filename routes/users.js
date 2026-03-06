var express = require('express');
var router = express.Router();
let userSchema = require('../schemas/users');

// GET all users (không lấy đã xoá mềm)
// GET /api/v1/users
router.get('/', async function (req, res, next) {
    try {
        let data = await userSchema.find({ isDeleted: false }).populate({ path: 'role', select: 'name description' });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET user by ID
// GET /api/v1/users/:id
router.get('/:id', async function (req, res, next) {
    try {
        let result = await userSchema.findOne({ _id: req.params.id, isDeleted: false })
            .populate({ path: 'role', select: 'name description' });
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "User không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// CREATE user
// POST /api/v1/users
router.post('/', async function (req, res, next) {
    try {
        let { username, password, email, fullName, avatarUrl, role } = req.body;
        let newUser = new userSchema({ username, password, email, fullName, avatarUrl, role });
        let result = await newUser.save();
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// UPDATE user
// PUT /api/v1/users/:id
router.put('/:id', async function (req, res, next) {
    try {
        let { username, email, fullName, avatarUrl, role } = req.body;
        let result = await userSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            { username, email, fullName, avatarUrl, role },
            { new: true }
        );
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "User không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// SOFT DELETE user
// DELETE /api/v1/users/:id
router.delete('/:id', async function (req, res, next) {
    try {
        let result = await userSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            { isDeleted: true },
            { new: true }
        );
        if (result) {
            res.status(200).send({ message: "Xoá mềm user thành công", data: result });
        } else {
            res.status(404).send({ message: "User không tồn tại" });
        }
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// ENABLE user (status = true)
// POST /api/v1/users/enable
// Body: { email, username }
router.post('/enable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" });
        }
        user.status = true;
        await user.save();
        res.status(200).send({ message: "Tài khoản đã được kích hoạt", data: user });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// DISABLE user (status = false)
// POST /api/v1/users/disable
// Body: { email, username }
router.post('/disable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        let user = await userSchema.findOne({ email, username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" });
        }
        user.status = false;
        await user.save();
        res.status(200).send({ message: "Tài khoản đã bị vô hiệu hoá", data: user });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;

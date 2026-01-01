const db = require("../config/database");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const saltRounds = 10;

const hashPassword = async (password) => {
   return await bcrypt.hash(password, saltRounds); 
}

exports.createUser = async (req, res) => {
    try{
    const { user_name, password} = req.body;
    const passwordHash = await hashPassword(password); 

    const { rows } = await db.query(
        "INSERT INTO users (name, password_hash) VALUES ($1, $2) RETURNING id, name",
        [user_name, passwordHash]
    );

    const user = rows[0];

    const token = jwt.sign(
        {userId: user.id, name:user.name},
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h'}
    );

        res.status(201).send({
            message: "User added successfully!",
            token,
            user: { id: user.id, user_name: user.name }
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    const {user_name, password} = req.body;

    try{        
        const {rows} = await db.query("SELECT id, name, password_hash FROM users WHERE name = $1", [user_name]);

        const user = rows[0];

        if(!user) return res.status(401).json({ message: 'Name not found'});
        
        const isCorrect = await bcrypt.compare(password, user.password_hash);
        if(!isCorrect) return res.status(401).json({message: 'Wrong password'});

        const token = jwt.sign(
        {userId: user.id, name:user.name},
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h'}
        );
        
        res.json({
            message: 'Login succesful',
            token,
            user: {id: user.id, user_name: user.name}
        });   
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}

exports.getUser = async(req, res) => {
    const userId = req.user.userId;

    try{
        const {rows} = await db.query('SELECT name FROM users WHERE id = $1',[userId]);

        if(!rows[0]) return res.status(404).json({message: 'user not found'});

        res.json(rows[0].name);
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
};
exports.getPicture = async(req, res) => {
    const userId = req.user.userId;

    try{
        const {rows} = await db.query('SELECT image FROM users WHERE id = $1',[userId]);

        if(!rows[0] || !rows[0].image){
            return res.status(404).json({message: 'image not found'});
        }

        const pictureBuffer = rows[0].image;

        res.set('Content-Type', 'image/jpeg');
        res.send(pictureBuffer);
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}

exports.changeName = async(req, res) => {
    const userId = req.user.userId;
    const {user_name} = req.body;

    try{
        const {rows} = await db.query('UPDATE users SET name = $1 WHERE id = $2 returning id, name', [user_name, userId]);

        if(!rows[0]) return res.status(404).json({message: 'user not found'});

        res.json({message: 'Name updated succesfully', user: rows[0].id})

    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}

exports.changePassword = async(req, res) => {
    const userId = req.user.userId;
    const {password} = req.body;

    try{
        password_hash = await hashPassword(password);

        const {rows} = await db.query("UPDATE users SET password_hash = $1 WHERE id = $2 returning id, name", [password_hash, userId]);
        if(!rows[0]) return res.status(404).json({message: 'user not found'});

        res.json({message: 'Password updated succesfully', user: rows[0].id})
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}

exports.updatePicture = async (req, res) => {
    const userId = req.user.userId;

    if(!req.file) return res.status(400).json({message: "No file uploaded"});

    const fileBuffer = req.file.buffer;

    try{
        const {rows} = await db.query("UPDATE users SET image = $1 WHERE id = $2", [fileBuffer, userId]);

        res.json({message: 'Image uploaded succesfully'});
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }  
}

exports.deletePicture = async (req,res) => {
    const userId = req.user.userId;

    try{
        const {rows} = await db.query("UPDATE users SET image = null WHERE id = $1", [userId]);

        res.json({message: 'Image removed succesfully'});
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}

exports.deleteUser = async (req,res) => {
    const userId = req.user.userId;

    try{
        const {rows} = await db.query("DELETE FROM users WHERE id = $1", [userId]);

        res.json({message: 'User removed succesfully'});
    }
    catch(err){
        console.error(err);
        res.status(500).json({message: 'Server Error'});
    }
}



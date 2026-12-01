import mongoose from "mongoose";
import { compare, genSalt, hash } from "bcrypt";

const { Schema, model } = mongoose;

const User_Schema = Schema({
    name: {
        type: String,
        required: true
    },
    apellidos: {
        type: String,
        required: false,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    phone: {
        type: String,
        unique: true,
        required: true,
        index: true
    },
    avatarUrl: {
        type: String,
        required: false,
        trim: true
    },
    last_login_date:{
        type: Date,
        required:false
    },
    position:{
        type: String,
        require: true
    },
    role:{
        type:String,
        required:true
    },
    permissions: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: 'permissions'
        }],
        default: []
    },
    online:{
        type:Boolean,
        required:true,
        default:false
    },
    fcmToken: {
        type: String,
        required: false,
        default: ''
    },
}, {
    timestamps: true
});

User_Schema.methods.toJSON = function () {
    const {
        __v,
        _id,
        password,
        privileges,
        privileges_menu,
        ...object
    } = this.toObject();
    object.id = _id;
    return object;
};

User_Schema.methods.validatePassword = async function (password) {
    return await compare(password, this.password);
};


User_Schema.pre('save', async function () {
    const user = this;
    if (!user.isModified('password')) return;

    const salt = await genSalt(8);
    const hashedPassword = await hash(user.password, salt);
    user.password = hashedPassword;
});

User_Schema.statics.getFieldsInfo = function () {
    return Object.keys(this.schema.paths)
        .map(field => ({
            name: field,
            properties: this.schema.paths[field]
        }));
};

const User = model('users',User_Schema);

export default User;

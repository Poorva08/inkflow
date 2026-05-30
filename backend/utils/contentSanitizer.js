const anonymizeUser = (user) => {
    if (!user) return user;
    if (typeof user === 'string') return user;
    const userObject = user.toObject ? user.toObject() : user;
    return {
        ...userObject,
        name: userObject.isDeleted ? 'Deleted User' : (userObject.name || 'Deleted User'),
        avatar: userObject.isDeleted ? '' : (userObject.avatar || ''),
    };
};

const sanitizeAuthor = (author) => {
    if (!author) return author;
    if (author.isDeleted || author.deletionRequest?.status === 'approved') {
        return {
            _id: author._id,
            name: 'Deleted User',
            avatar: '',
            isDeleted: true,
        };
    }
    return anonymizeUser(author);
};

const sanitizePost = (post) => {
    if (!post) return post;
    const postObject = post.toObject ? post.toObject() : post;
    if (postObject.author) {
        postObject.author = sanitizeAuthor(postObject.author);
    }
    return postObject;
};

const sanitizeComment = (comment) => {
    if (!comment) return comment;
    const commentObject = comment.toObject ? comment.toObject() : comment;
    if (commentObject.author) {
        commentObject.author = sanitizeAuthor(commentObject.author);
    }
    return commentObject;
};

module.exports = { anonymizeUser, sanitizeAuthor, sanitizePost, sanitizeComment };

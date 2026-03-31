'use strict';

var mysql_query = require('../mysql/mysql_query');

//新建
module.exports.newQQvisit = function(qq, callback) {
	console.log(qq);
  mysql_query('INSERT INTO wm_QQvisit (user, qq, visitdatetime) '+
    'SELECT user, qq, Now() FROM wm_user WHERE qq = ? ',
    [qq], callback);
};

module.exports.newvisit = function(user, callback) {
  mysql_query('INSERT INTO wm_visit (user, visitdatetime) '+
    'VALUES(?,  Now());',
    [user], callback);
};
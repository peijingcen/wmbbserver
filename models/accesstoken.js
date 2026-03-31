'use strict';

var mysql_query = require('../mysql/mysql_query');

//插入新的access_token
module.exports.newaccesstoken = function(accesstoken, callback) {
  mysql_query('INSERT INTO wm_accesstoken (access_token, datetime) '+
    'VALUES(?,  Now());',
    [accesstoken], callback);
};


//获取最新的
module.exports.getaccesstoken = function(callback) {
  mysql_query('SELECT access_token from wm_accesstoken ORDER BY id DESC LIMIT 1;',
    [], callback);
};
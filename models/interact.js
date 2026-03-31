'use strict';

var mysql_query = require('../mysql/mysql_query');


//新建
module.exports.newinteract = function(Type, Message, callback) {
	mysql_query('INSERT INTO wm_interact (Type, Message) VALUES (?,?);', [Type, Message], callback);
};

//修改
module.exports.editinteract = function(interact, Type, Message, callback) {
	mysql_query('UPDATE wm_interact SET Type=?, Message=? WHERE interact=?;', [Type, Message, interact], callback);
};

//列表
module.exports.getinteracts = function(Type, callback) {
	var param = [];
	var sql = 'SELECT interact, Type, Message FROM wm_interact where Type = ? order by rand() limit 1;';
	param.push(Type);
	mysql_query(sql, param, callback);
};

//列表
module.exports.getinteractsBaidu = function(callback) {
	var param = [];
	var sql = 'SELECT interact, Type, Message FROM wm_interact WHERE Type in (\'HYHY\',\'HYDC\',\'HYDM\',\'HYYJ\',\'HYCUS\') ;';
	mysql_query(sql, param, callback);
};

//列表模糊
module.exports.getinteractslike = function(Type, callback) {
	var param = [];
	var likeType = Type + '%';
	var sql = 'SELECT interact, Type, Message FROM wm_interact where Type like ?;';
	param.push(likeType);
	mysql_query(sql, param, callback);
};

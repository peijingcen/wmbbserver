'use strict';

var mysql_query = require('../mysql/mysql_query');
var wmbbuserModel = require('./wmbbusers.js');
var accesstokenModel = require('./accesstoken.js');
var request = require('request');
var moment = require('moment');
var weixin = require('./weixin.js');

module.exports.newsimpenqucount = function (user, serv, depaPort, destPort, callback) {
	mysql_query('INSERT INTO wm_simpenqucount (user,serv,depaPort,destPort,scount) VALUES (?,?,?,?,1);', [user, serv, depaPort, destPort], callback);
};

//验证存在
module.exports.existsCount = function(user, serv, depaPort, destPort, callback) {
	mysql_query('SELECT 1 FROM wm_simpenqucount WHERE user = ? AND serv = ? AND depaPort = ? AND destPort = ?;', [carrName], callback);
};

module.exports.editCount = function (simpenqucount, callback) {
	mysql_query('update wm_simpenqucount set editCount = editCount + 1 where simpenqucount = ?;', [simpenqucount], callback);
};



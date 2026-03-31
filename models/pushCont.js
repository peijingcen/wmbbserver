'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表
module.exports.getpushConts = function(port, serv, servOpti, callback) {
  mysql_query('SELECT tb.userAcco, tb.`name`, IFNULL(tc.compAlia,tb.compAlia) compAlia, tb.mobi, ta.cont, tc.logo, tb.`user` ' +
    'FROM wm_cont ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON ta.comp = tc.comp ' +
    'WHERE DATEDIFF(NOW(),ta.pushTime) <= 0 AND ta.`port` = ? AND ta.serv = ? AND ta.servOpti = ? ORDER BY RAND() LIMIT 3;',
    [port, serv, servOpti], callback);
};
'use strict';

var mysql_query = require('../mysql/mysql_query');

//详情
module.exports.getBlackStat = function(userName, callback) {
  mysql_query('SELECT COUNT(1) totalRows FROM wm_blacklist ta '+
    'INNER JOIN wm_user tb ON (ta.`user` = tb.`user` OR (tb.comp > 0 AND ta.comp = tb.comp)) '+
    'AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) '+
    'WHERE TIMESTAMPDIFF(SECOND,ta.startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,ta.expiTime,NOW()) < 0 AND ta.listType = 1;',
    [userName,userName], callback);
};
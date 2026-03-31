'use strict';

var mysql_query = require('../mysql/mysql_query');


//列表
module.exports.getTranslations = function(page, callback) {
  var param = [];
  var sql = 'SELECT Translation,Code,English,Chinese from wm_Translation WHERE 1=1 ';
  if (page) {
    page = '%' + page + '%';
    sql += 'AND Page like ? ';
    param.push(page);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};


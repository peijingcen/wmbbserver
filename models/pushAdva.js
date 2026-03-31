'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表
module.exports.getpushAdvas = function(carr,  depaPort,  destPort, serv, callback) {
  var param = [];
  var sql = 'SELECT tb.userAcco, tb.`name`, IFNULL(tc.compAlia,tb.compAlia) compAlia, tb.mobi, ta.advantage, tc.logo, tb.`user` ' +
    'FROM wm_advantage ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON ta.comp = tc.comp '+
    'LEFT JOIN wm_port td ON ta.depaPort = td.port '+
    'LEFT JOIN wm_port te ON ta.destPort = te.port '+
    'WHERE DATEDIFF(NOW(),ta.pushTime) <= 0 AND ta.advaType = 0 ';
  var a = JSON.parse(carr);
  if(a.length > 0){
    var b = [];
    a.forEach(function(row){
      b.push(row.carr);
    });
    sql += 'AND ta.carr IN (?) ';
    param.push(b);
  }
  sql += 'AND (ta.depaLine = td.line OR ta.depaPort = ? OR ? = 0) '
  + 'AND (ta.destLine = te.line OR ta.destPort = ? OR ? = 0) AND ta.serv = ? ';
  param.push(depaPort, depaPort, destPort, destPort, serv);
  sql += ' ORDER BY RAND() LIMIT 3;';  
  mysql_query(sql, param, callback);
};

//列表特种
module.exports.getpushAdvaSpecs = function(depaPort,destPort, serv, callback) {
  mysql_query('SELECT tb.userAcco, tb.`name`, IFNULL(tc.compAlia,tb.compAlia) compAlia, tb.mobi, ta.adva, tc.logo, tb.`user` ' +
    'FROM wm_advantage ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON ta.comp = tc.comp ' +
    'WHERE DATEDIFF(NOW(),ta.pushTime) <= 0 AND ta.advaType = 1 '+
    'AND (ta.depaPort = ? OR ta.depaPort = ?) AND ta.serv = ? ' +
    'ORDER BY RAND() LIMIT 3;', [depaPort,destPort, serv], callback);
};

'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表行数
module.exports.getCarrCount = function(serv, hot, carrName, callback) {
  var param = [];
  var sql = '';
  if (serv && serv != '0') {
    sql = 'SELECT COUNT(ta.carr) AS totalRows FROM wm_carr AS ta '+
      'INNER JOIN wm_servCarr AS tb ON ta.carr = tb.carr WHERE tb.serv = ? ';
    param.push(serv);
  }
  else {
    sql = 'SELECT COUNT(ta.carr) AS totalRows FROM wm_carr AS ta WHERE 1 = 1 ';
  }
  if (serv && serv != '0' && hot && hot != '0'){
    sql += 'AND tb.hot = 1 ';
  }
  if (carrName && carrName != '0'){
    carrName = '%' + carrName + '%';
    sql += 'AND ta.carrName LIKE ? ';
    param.push(carrName);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getCarrs = function(rowCount, pageIndex, serv, hot, carrName, callback) {
  var param = [];
  var sql = '';
  if (serv && serv != '0') {
    sql = 'SELECT ta.carr, tb.serv, ta.carrName FROM wm_carr AS ta '+
      'INNER JOIN wm_servCarr AS tb ON ta.carr = tb.carr WHERE tb.serv = ? ';
    param.push(serv);
  }
  else {
    sql = 'SELECT ta.carr, ta.carrName FROM wm_carr AS ta WHERE 1 = 1 ';
  }
  if (serv && serv != '0' && hot && hot != '0'){
    sql += 'AND tb.hot = 1 ';
  }
  if (carrName && carrName != '0'){
    carrName = '%' + carrName + '%';
    sql += 'AND ta.carrName LIKE ? ';
    param.push(carrName);
  }
  sql += 'ORDER BY ta.carrName ';
  if (rowCount && rowCount != '0') {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex || pageIndex == '0') {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//详情
module.exports.getCarr = function(carr, callback) {
  mysql_query('SELECT carr, carrName FROM wm_carr WHERE carr = ? ;', [carr], callback);
};

//承运商的服务列表
module.exports.getCarrServs = function(carr, callback) {
  mysql_query('SELECT ? AS carr, ta.serv, ta.servName, CASE WHEN ISNULL(tb.hot) THEN 0 ELSE 1 END AS hot, '+
    'CASE WHEN ISNULL(tb.serv) THEN 0 ELSE 1 END AS own FROM wm_serv AS ta '+
    'LEFT JOIN wm_servCarr AS tb ON ta.serv = tb.serv AND tb.carr = ? ;', [carr, carr], callback);
};

//验证承运商存在性
module.exports.existsCarr = function(carrName, callback) {
  mysql_query('SELECT 1 FROM wm_carr WHERE carrName = ? ;', [carrName], callback);
};

//新建承运商
module.exports.newCarr = function(carrName, callback) {
  mysql_query('INSERT INTO wm_carr (carrName) VALUES (?);', [carrName], callback);
};

//验证承运商对应服务的存在性
module.exports.existsCarrServ = function(carr, serv, callback) {
  mysql_query('SELECT 1 FROM wm_servCarr WHERE carr = ? AND serv = ? ;', [carr, serv], callback);
};

//添加承运商对应的服务
module.exports.newCarrServ = function(carr, serv, hot, callback) {
  mysql_query('INSERT INTO wm_servCarr (carr, serv, hot) VALUES (?, ?, ?);', [carr, serv, hot], callback);
};

//修改承运商
module.exports.editCarr = function(carr, carrName, callback) {
  mysql_query('UPDATE wm_carr SET carrName = ? WHERE carr = ?;', [carrName, carr], callback);
};

//修改承运商对应的服务
module.exports.editCarrServ = function(carr, serv, hot, callback) {
  mysql_query('UPDATE wm_servCarr SET hot = ? WHERE carr = ? AND serv = ? ;', [hot, carr, serv], callback);
};

//删除承运商对应的服务
module.exports.delCarrServ = function(carr, serv, callback) {
  mysql_query('DELETE FROM wm_servCarr WHERE carr = ? AND serv = ?;', [carr, serv], callback);
};

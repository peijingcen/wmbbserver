'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getLineCount = function(lineType, callback) {
  var param = [];
  var sql = 'SELECT COUNT(line) AS totalRows FROM wm_line ';
  if (lineType){
    sql += 'WHERE lineType = ? ';
    param.push(lineType);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getLines = function(rowCount, pageIndex, lineType, callback) {
  var param = [];
  var sql = 'SELECT line, lineName, lineType FROM wm_line ';
  if (lineType){
    sql += 'WHERE lineType = ? ';
    param.push(lineType);
  }
  sql += 'ORDER BY CONVERT( lineName USING gbk ) ';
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
module.exports.getLine = function(line, callback) {
  mysql_query('SELECT line, lineName, lineType FROM wm_line WHERE line = ? LIMIT 1;', [line], callback);
};

//验证存在性
module.exports.existsLine = function(lineName, callback) {
  mysql_query('SELECT 1 FROM wm_line WHERE lineName = ? ;', [lineName], callback);
};

//新建
module.exports.newLine = function(lineName, callback) {
  mysql_query('INSERT INTO wm_line (lineName) VALUES (?);', [lineName], callback);
};

//修改
module.exports.editLine = function(line, lineName, callback) {
  mysql_query('UPDATE wm_line SET lineName = ?  WHERE line = ?;', [lineName, line], callback);
};
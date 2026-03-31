'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getinquiryCount = function(senduser, ISC, callback) {
	console.log('ISC='+ISC);
  var param = [];
  var sql = 'SELECT COUNT(inquiry) AS totalRows FROM wm_inquiry WHERE 1=1 ';
  if (senduser||ISC==0) {
    sql += ' AND senduser = ? ';
    param.push(senduser);
  }
  sql += ';';
  console.log('sql='+sql);
  mysql_query(sql, param, callback);
};

//列表
module.exports.getinquirys = function(rowCount, pageIndex, senduser, ISC, callback) {
  var param = [];
  var sql = 'SELECT ta.inquiry, ta.senduser, tb.userAcco, ta.name, ta.compAlia, ta.tel, ta.title, ta.message, ta.sendtime, ta.isdeal ' +
            'FROM wm_inquiry ta ' +
            'LEFT JOIN wm_user tb ON ta.senduser = tb.user ' +
            'WHERE DATEDIFF(NOW(),sendtime)<=90 ';
  if (senduser||ISC==0) {
    sql += ' AND ta.senduser = ? ';
    param.push(senduser);
  }
  sql += 'order by IFNULL(ta.istop,0) desc, ta.inquiry desc ';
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
module.exports.getinquiry = function(inquiry, callback) {
  mysql_query('SELECT ta.inquiry, ta.senduser, tb.userAcco, ta.name, ta.compAlia,ta.tel, ta.title, ta.message, ta.sendtime, ta.isdeal  ' +
    'FROM wm_inquiry ta ' +
    'LEFT JOIN wm_user tb ON ta.senduser = tb.user '+
    'WHERE inquiry= ? LIMIT 1;', [inquiry], callback);
};

//新建
module.exports.newinquiry = function(senduser, name, compAlia, tel, title, message, callback) {
  mysql_query('INSERT INTO wm_inquiry (senduser,name,compAlia,tel,title,message,isdeal,sendtime) VALUES (?,?,?,?,?,?,0,Now());',
    [senduser,name,compAlia,tel,title,message], callback);
};

module.exports.getPermIn = function(userName, code,  callback) {
	var param = [];
	console.log('userName='+userName);
	console.log('code='+code);
	var sql = 'SELECT ta.user,ta.userAcco, '+
						'IF(ta.VIPType <= substring(ts.Content,1,1),1,0) ISF, '+
						'IF(ta.VIPType <= substring(ts.Content,2,1),1,0) ISC '+
						'from v_user ta '+ 
						'INNER JOIN wm_SysRemark ts ON code = ? '+
						'WHERE ta.userAcco = ?;';
	param.push(code,userName);
	mysql_query(sql, param, callback);
}

module.exports.getPerm = function(userName, callback) {
	var param = [];
	var sql = 'SELECT ta.user,ta.userAcco, ta.ISSend ISF,  ta.ISScan ISC  '+
						'from v_userByIn ta '+ 
						'WHERE  ta.userAcco = ?;';
	param.push(userName);
	mysql_query(sql, param, callback);
}

//详情
module.exports.getinquiryper24 = function(ID, callback) {
	console.log('ID='+ID)
  mysql_query('SELECT ta.inquiry, ta.senduser, tb.userAcco, ta.name, ta.compAlia, ta.tel, ta.message, ta.sendtime, ta.isdeal, ta.istop  ' +
    'FROM wm_inquiry ta ' +
    'LEFT JOIN wm_user tb ON ta.senduser = tb.user '+
    'WHERE ta.inquiry>=? ;', [ID], callback);
};

//时间允许
module.exports.gettime = function(callback) {
  mysql_query('SELECT inquiry, TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 09:30:00\'), NOW()) morning, '+
			' TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 20:30:00\'), NOW()) afternoon FROM wm_inquiry WHERE TIMESTAMPDIFF(HOUR, sendtime, NOW() ) <=12 LIMIT 1;', [], callback);
};

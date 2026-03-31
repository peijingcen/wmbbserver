'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表行数
module.exports.getPortCount = function(serv, line, name, hot, lineType, callback) {
  var param = [];
  var sql = '';
  if (serv && serv != '0') {
    sql = 'SELECT COUNT(ta.`port`) AS totalRows FROM wm_port AS ta ' +
      'INNER JOIN wm_servPort tb ON ta.`port` = tb.`port` WHERE tb.serv = ? ';
    param.push(serv);
  }
  else {
    sql = 'SELECT COUNT(ta.`port`) AS totalRows FROM wm_port AS ta WHERE 1 = 1 ';
  }
  if (line && line != '0'){
    if (lineType == 1){
      sql += 'AND ta.line = ? ';
    }
    else {
      sql += 'AND ta.airLine = ? ';
    }
    param.push(line);
  }
  if (name){
    name = name + '%';
    sql += 'AND (ta.portName LIKE ? OR ta.chsName LIKE ?) ';
    param.push(name,name);
  }
  if (serv && serv != '0' && hot && hot != '0'){
    sql += 'AND tb.hot = 1 ';
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getPorts = function(rowCount, pageIndex, serv, line, name, hot, lineType, callback) {
  var param = [];
  var sql = '';
  if (serv && serv != '0') {
    sql = 'SELECT ta.`port`, ta.code5, ta.code3, ta.portName, ta.chsName, ta.line, tb.serv, tb.hot FROM wm_port AS ta ' +
      'INNER JOIN wm_servPort tb ON ta.`port` = tb.`port` WHERE tb.serv = ? ';
    param.push(serv);
  }
  else {
    sql = 'SELECT ta.`port`, ta.code5, ta.code3, ta.portName, ta.chsName, ta.line FROM wm_port AS ta WHERE 1 = 1 ';
  }
  if (line && line != '0'){
    if (lineType == 1){
      sql += 'AND ta.line = ? ';
    }
    else {
      sql += 'AND ta.airLine = ? ';
    }
    param.push(line);
  }
  if (name){
    name = name + '%';
    sql += 'AND (ta.portName LIKE ? OR ta.chsName LIKE ?) ';
    param.push(name,name);
  }
  if (serv && serv != '0' && hot && hot != '0'){
    sql += 'AND tb.hot = 1 ';
  }
  sql += 'ORDER BY ta.portName ';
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

//列表 最近使用
module.exports.getRecentPorts = function(userName, serv, line, type, callback) {
  var param = [];
  var sql = 'SELECT  ta.`port`, ta.code5, ta.code3, ta.portName, ta.chsName FROM wm_port AS ta ';
  if (type == '1'){
    sql += 'INNER JOIN (select depaPort, enquer, serv, MAX(enqu) enqu from wm_enqu GROUP BY depaPort,enquer,serv) AS tb ON ta.`port` = tb.depaPort  ' +
      'INNER JOIN wm_user AS tc ON tb.enquer = tc.`user` ';
  }
  else if (type == '2') {
    sql += ' INNER JOIN (select destPort, enquer, serv, MAX(enqu) enqu from wm_enqu GROUP BY destPort,enquer,serv) AS tb ON ta.`port` = tb.destPort ' +
    'INNER JOIN wm_user AS tc ON tb.enquer = tc.`user` ';
  }
  else if (type == '3') {
    sql += 'INNER JOIN (select port, conser, serv, MAX(cons) cons from wm_cons GROUP BY port,conser,serv) AS tb ON ta.`port` = tb.`port` ' +
      'INNER JOIN wm_user AS tc ON tb.conser = tc.`user` ';
  }
  sql += 'WHERE (tc.userAcco = ? OR (tc.mobi = ? AND tc.mobiBind = 1)) ';
  param.push(userName,userName);
  if (serv && serv != '0') {
    sql += 'AND tb.serv = ? ';
    param.push(serv);
  }
  if (line && line != '0'){
    sql += 'AND ta.line = ? ';
    param.push(line);
  }
  if (type == '1' || type == '2'){
    sql += 'ORDER BY tb.enqu DESC LIMIT 5;';
  }
  else if (type == '3'){
    sql += 'ORDER BY tb.cons DESC LIMIT 5;';
  }
  mysql_query(sql, param, callback);
};

//详情
module.exports.getPort = function(port, callback) {
  mysql_query('SELECT `port`, code5, code3, portName, line, chsName, regi FROM wm_port WHERE port = ? ;', [port], callback);
};

//港口的服务列表
module.exports.getPortServs = function(port, callback) {
  mysql_query('SELECT ? AS `port`, ta.serv, ta.servName, CASE WHEN ISNULL(tb.serv) THEN 0 ELSE 1 END AS own '+
    'FROM wm_serv AS ta LEFT JOIN wm_servPort AS tb ON ta.serv = tb.serv AND tb.`port` = ? ;', [port, port], callback);
};

//验证口岸存在性
module.exports.existsPort = function(portName, line, callback) {
  mysql_query('SELECT 1 FROM wm_port WHERE portName = ? AND line = ? ;', [portName, line], callback);
};

//新建口岸
module.exports.newPort = function(portName, line, callback) {
  mysql_query('INSERT INTO wm_port (portName, line) VALUES (?, ?);', [portName, line], callback);
};

//验证口岸对应服务的存在性
module.exports.existsPortServ = function(port, serv, callback) {
  mysql_query('SELECT 1 FROM wm_servPort WHERE port = ? AND serv = ? ;', [port, serv], callback);
};

//添加口岸对应的服务
module.exports.newPortServ = function(port, serv, callback) {
  mysql_query('INSERT INTO wm_servPort (port, serv) VALUES (?, ?);', [port, serv], callback);
};

//修改口岸
module.exports.editPort = function(port, portName, line, callback) {
  mysql_query('UPDATE wm_port SET portName = ?, line = ? WHERE port = ?;', [portName, line, port], callback);
};

//删除口岸对应的服务
module.exports.delPortServ = function(port, serv, callback) {
  mysql_query('DELETE FROM wm_servPort WHERE port = ? AND serv = ?;', [port, serv], callback);
};

//列表 最近使用
module.exports.getPortByuser = function(user, serv, type, callback) {
	var param = [];
	var sql = 'SELECT  ta.`port`, ta.code5, ta.code3, ta.portName, ta.chsName FROM wm_port AS ta ';
	if (type == '1'){
		sql += 'INNER JOIN (select depaPort, enquer, serv, MAX(simpenqu) simpenqu from wm_simpenqu WHERE enquer=? AND serv=? GROUP BY depaPort,enquer,serv) AS tb ON ta.`port` = tb.depaPort  ';
		param.push(user,serv);
	}
	else if (type == '2') {
		sql += 'INNER JOIN (select destPort, enquer, serv, MAX(simpenqu) simpenqu from wm_simpenqu WHERE enquer=? AND serv=? GROUP BY destPort,enquer,serv) AS tb ON ta.`port` = tb.destPort  ';
		param.push(user,serv);
	}
	else if (type == '3') {
		sql += 'INNER JOIN (select depaPort, resUser, serv, MAX(simpcabDisp) simpcabDisp from wm_simpcabDisp WHERE resUser=? AND serv=? GROUP BY depaPort,resUser,serv) AS tb ON ta.`port` = tb.depaPort  ';
		param.push(user,serv);
	}
	else if (type == '4') {
		sql += 'INNER JOIN (select destPort, resUser, serv, MAX(simpcabDisp) simpcabDisp from wm_simpcabDisp WHERE resUser=? AND serv=? GROUP BY destPort,resUser,serv) AS tb ON ta.`port` = tb.destPort  ';
		param.push(user,serv);
	}  
	else if (type == '5'){
		sql += 'INNER JOIN (select depaPort, user, serv, MAX(hisdata) hisdata from wm_hisdata WHERE user=? AND serv=? AND depaPort>0 GROUP BY depaPort,user,serv) AS tb ON ta.`port` = tb.depaPort  ';
		param.push(user,serv);
	}
	else if (type == '6') {
		sql += 'INNER JOIN (select destPort, user, serv, MAX(hisdata) hisdata from wm_hisdata WHERE user=? AND serv=? AND destPort>0 GROUP BY destPort,user,serv) AS tb ON ta.`port` = tb.destPort  ';
		param.push(user,serv);
	}
	else if (type == '7') {
		sql += 'INNER JOIN (select `port`, user, serv, MAX(hisdata) hisdata from wm_hisdata WHERE user=? AND serv=? AND port>0 GROUP BY port,user,serv) AS tb ON ta.`port` = tb.`port`  ';
		param.push(user,serv);
	}  
	else if (type == '8') {
		sql += 'INNER JOIN (select `port`, user, serv, MAX(hisdata) hisdata from wm_hisdata WHERE user=? AND IFNULL(serv,0)=0 AND port>0 GROUP BY port,user,serv) AS tb ON ta.`port` = tb.`port`  ';
		param.push(user);
	} 
	if (type == '1' || type == '2'){
		sql += 'ORDER BY tb.simpenqu DESC LIMIT 5;';
	}
	else if (type == '3' || type == '4'){
		sql += 'ORDER BY tb.simpcabDisp DESC LIMIT 5;';
	}
	else if (type == '5' || type == '6' || type == '7' || type == '8'){
		sql += 'ORDER BY tb.hisdata DESC LIMIT 5;';
	}   
	console.log(sql);
	mysql_query(sql, param, callback);
};



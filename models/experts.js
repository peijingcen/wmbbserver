'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getExpertsCount = function(callback) {
  var param = [];
  var sql = 'SELECT COUNT(experts) AS totalRows FROM wm_experts;';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getExpertss = function(rowCount, pageIndex, callback) {
  var param = [];
  var sql = 'SELECT ta.experts, ta.user, tb.userAcco, tb.mobi, tb.name, tb.comp, tb.compAlia, tb.logo, ta.adv1, ta.adv2, ta.adv3, tb.headlogostr  '+
  'FROM wm_experts ta '+
  'LEFT JOIN v_user tb on ta.user = tb.user ';

  if (rowCount && rowCount != 0) {
    sql += 'limit ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//详情
module.exports.getExperts = function(experts, callback) {
  mysql_query('SELECT ta.experts, ta.user, tb.userAcco, tb.mobi, tb.name, tb.comp, tb.compAlia, tb.logo, ta.adv1, ta.adv2, ta.adv3, tb.headlogostr ' +
    'FROM wm_experts ta ' +
    'LEFT JOIN v_user tb on ta.user = tb.user ' +
    'WHERE ta.experts= ? LIMIT 1;', [experts], callback);
};

//验证存在性
module.exports.existsExperts = function(user, callback) {
  mysql_query('SELECT 1 FROM wm_experts WHERE user = ?;', [user], callback);
};

//总行数
module.exports.getAdvaCount = function(user, advaType, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.adva) AS totalRows FROM wm_adva AS ta WHERE 1=1 ';

  if (advaType == '1') {
    sql += ' AND ta.advaType = 1 ';
  }
  else if (advaType == '0'){
    sql += ' AND ta.advaType = 0 ';
  }

  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }

  sql += ';';
  mysql_query(sql, param, callback);
};


//列表
module.exports.getAdvas = function(rowCount, pageIndex, user, advaType,  callback) {
  var param = [];
  var sql = 'SELECT ta.adva, tb.servName, tc.carrName, td.portName depaPortName, te.portName destPortName, ta.enab, ' +
    'ta.`user`, tf.`name` userName, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ' +
    'IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, IF(DATEDIFF(NOW(),ta.vipTime) <= 0,1,0) isVip, ' +
    'IF(DATEDIFF(NOW(),ta.pushTime) <= 0,1,0) isPush ' +
    'FROM wm_adva AS ta ' +
    'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
    'LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr ' +
    'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
    'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` ' +
    'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` ' +
    'WHERE 1=1 ';
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  if (advaType == '1') {
    sql += ' AND ta.advaType = 1 ';
  }
  else if (advaType == '0'){
    sql += ' AND ta.advaType = 0 ';
  }
  if (rowCount && rowCount != 0) {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//总行数
module.exports.getContCount = function( user, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.cont) AS totalRows FROM wm_cont ta WHERE 1=1 ';

  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getConts = function(rowCount, pageIndex, user, callback) {
  var param = [];
  var sql = 'SELECT ta.cont, tb.servName, tc.`name` servOptiName, td.portName, te.`name` AS userName, ta.`user`, ' +
    'ta.creator, tf.`name` AS creatName, ta.enab, IF(DATEDIFF(NOW(),ta.platTime) <= 0, 1, 0) isPlat, ' +
    'IF(DATEDIFF(NOW(),ta.vipTime) <= 0, 1, 0) isVip, IF(DATEDIFF(NOW(),ta.pushTime) <= 0, 1, 0) isPush ' +
    'FROM wm_cont AS ta LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
    'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti ' +
    'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
    'LEFT JOIN wm_user AS te ON ta.`user` = te.`user` ' +
    'LEFT JOIN wm_user AS tf ON ta.creator = tf.`user` ' +
    'WHERE 1=1 ';
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  sql += 'ORDER BY ta.platTime DESC, ta.vipTime DESC, ta.pushTime DESC, ta.cont DESC ';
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

//公司详情
module.exports.getComp = function (comp, callback) {
  mysql_query('select ta.comp, ta.compName, ta.compAlia, ta.phon, ta.addr, ta.logo, ta.information, ta.retelno, ta.reEmail '+
    ' from wm_comp ta ' +
    ' where ta.comp = ?;', [comp], callback);
};

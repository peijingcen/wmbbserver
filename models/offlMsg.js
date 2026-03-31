'use strict';

var mysql_query = require('../mysql/mysql_query');

//未读数
module.exports.getMsgUnread = function(userAcco, callback) {
  mysql_query('SELECT COUNT(1) unreadCount FROM wm_offlMsg AS ta INNER JOIN wm_user AS tb ON ta.reciUser = tb.`user` '+
    'WHERE (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) AND ta.isRead = 0;', [userAcco,userAcco], callback);
};

//列表
module.exports.getOfflMsgCount = function(user, otUser, path, sendTimeFrom, sendTimeTo, IsRead, callback) {
  var param = [];
  var sql = 'SELECT COUNT(1) AS totalRows FROM wm_offlMsg ';
  param.push(user, user);
  if(otUser && otUser != '0'){
    sql += 'WHERE ((reciUser = ? AND sendUser = ?) OR (sendUser = ? AND reciUser = ?)) ';
    param.push(user, otUser, user, otUser);
  }
  else {
    sql += 'WHERE (reciUser = ? OR sendUser = ?) ';
    param.push(user, user);
  }
  if (path){
    sql += 'AND CASE WHEN reciUser = ? THEN reciPath WHEN sendUser = ? THEN sendPath END = ? ';
    param.push(user, user, path);
  }
  if (sendTimeFrom) {
    sql += 'AND DATEDIFF(?, sendTime) >= 0 ';
    param.push(sendTimeFrom);
  }
  if (sendTimeTo) {
    sql += 'AND DATEDIFF(?, sendTime) <= 0 ';
    param.push(sendTimeTo);
  }
  if (IsRead) {
    sql += 'AND IsRead = ? ';
    param.push(IsRead);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getOfflMsgs = function(rowCount, pageIndex, user, otUser, path, sendTimeFrom, sendTimeTo, IsRead, callback) {
  var param = [];
  var sql = 'SELECT offlMsg, reciUser, sendUser, sendTime, tit, msg, isRead, ' +
    'CASE WHEN reciUser = ? THEN reciPath WHEN sendUser = ? THEN sendPath END path ' +
    'FROM wm_offlMsg ';
  param.push(user, user);
  if(otUser && otUser != '0'){
    sql += 'WHERE ((reciUser = ? AND sendUser = ?) OR (sendUser = ? AND reciUser = ?)) ';
    param.push(user, otUser, user, otUser);
  }
  else {
    sql += 'WHERE (reciUser = ? OR sendUser = ?) ';
    param.push(user, user);
  }
  if (path){
    sql += 'AND CASE WHEN reciUser = ? THEN reciPath WHEN sendUser = ? THEN sendPath END = ? ';
    param.push(user, user, path);
  }
  if (sendTimeFrom) {
    sql += 'AND DATEDIFF(?, sendTime) >= 0 ';
    param.push(sendTimeFrom);
  }
  if (sendTimeTo) {
    sql += 'AND DATEDIFF(?, sendTime) <= 0 ';
    param.push(sendTimeTo);
  }
  if (IsRead) {
    sql += 'AND IsRead = ? ';
    param.push(IsRead);
  }
  sql += 'ORDER BY offlMsg DESC ';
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

//读
module.exports.readOfflMsg = function (user, otUser, callback){
  var param = [];
  var sql = 'UPDATE wm_offlMsg SET isRead = 1 WHERE reciUser = ? ';
  param.push(user );
  if (otUser && otUser != '0') {
    sql += ' AND sendUser = ? ';
    param.push(otUser);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//添加
module.exports.addOfflMsg = function(user, reciUser, tit, msg, callback) {
  mysql_query('INSERT INTO wm_offlMsg (sendUser, reciUser, sendTime, tit, msg, sendPath, reciPath, isRead) ' +
    'VALUES (?, ?, NOW(), ?, ?, 1, 2, 0);',
    [user, reciUser, tit, msg], callback);
};

//修改
module.exports.editOfflMsg = function(offlMsg, user, path, callback) {
  mysql_query('SELECT reciUser, sendUser FROM wm_offlMsg WHERE offlMsg = ? ', [offlMsg], function (err, resMsg) {
    if (resMsg[0].sendUser == user){
      mysql_query('UPDATE wm_offlMsg SET sendPath = ? WHERE offlMsg = ? ;', [path, offlMsg], callback);
    }
    else if (resMsg[0].reciUser == user){
      mysql_query('UPDATE wm_offlMsg SET reciPath = ? WHERE offlMsg = ? ;', [path, offlMsg], callback);
    }
    else {
      callback(true,{affectedRows:0})
    }
  });
};

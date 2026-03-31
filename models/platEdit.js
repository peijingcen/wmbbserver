'use strict';
var mysql_query = require('../mysql/mysql_query');

//获取token
module.exports.getToken = function(userName, callback) {
  mysql_query('SELECT token, tokeLife, now() + 0 AS currTime, serv, servOpti, platUserMngr, indu, line, `port`, '+
    'carr, `user`, comp, `query`, platProv, platProvCheck, platProvSp, platAdva, platAdvaCheck, platCont, platContCheck, '+
    'VIP, VIPCheck, adva, deposit, paidMngr, blacklist, meeting, pushAdva, pushCont, pushAdvaCheck, pushContCheck, ' +
    'mailProm, cabFee, cabGuar, servGuar, rech, querMngr FROM wm_platUser WHERE userAcco = ? ;', [userName], callback);
};

//更新token
module.exports.relayToken = function(userName, token, callback) {
  mysql_query('UPDATE wm_platUser SET tokeLife = now() + interval 3 hour + 0 WHERE userAcco = ? and token = ?;',
    [userName,token], callback);
};

//验证token
module.exports.checkToken = function(userName, token, callback) {
  if (userName && token) {
    module.exports.getToken(userName, function(err, result) {
      if ((!err) && result.length > 0 && result[0].token == token && result[0].tokeLife >= result[0].currTime) {
        module.exports.relayToken(userName, token, function() {});
        callback({success: true, platUser: result[0].platUser,
          serv: result[0].serv, servOpti: result[0].servOpti, platUserMngr: result[0].platUserMngr,
          indu: result[0].indu, line: result[0].line, port: result[0].port, carr: result[0].carr, user:result[0].user,
          comp: result[0].comp, query: result[0].query, platProv: result[0].platProv, platProvCheck: result[0].platProvCheck,
          platProvSp: result[0].platProvSp, platAdva: result[0].platAdva, platAdvaCheck: result[0].platAdvaCheck,
          platCont: result[0].platCont, platContCheck: result[0].platContCheck, VIP: result[0].VIP, VIPCheck: result[0].VIPCheck,
          adva: result[0].adva, deposit: result[0].deposit, paidMngr: result[0].paidMngr, blacklist: result[0].blacklist,
          meeting: result[0].meeting, pushAdva: result[0].pushAdva, pushCont: result[0].pushCont, pushAdvaCheck: result[0].pushAdvaCheck,
          pushContCheck: result[0].pushContCheck, mailProm: result[0].mailProm, cabFee: result[0].cabFee,
          cabGuar: result[0].cabGuar, servGuar: result[0].servGuar, rech: result[0].rech, querMngr: result[0].querMngr });
      }
      else {
        callback({sucess:false});
      }
    });
  }
  else {
    callback({success:false});
  }
};

//修改logo
module.exports.chgLogo = function(user, comp, logo, callback) {
  var sql = '';
  var param = [];
  if (comp > 0){
    console.log(1);
    sql = 'UPDATE wm_comp SET logo = ? WHERE comp = ?;';
    param.push(logo, comp);
  }
  else {
    console.log(2);
    sql = 'UPDATE wm_user SET logo = ? WHERE user = ?;';
    param.push(logo, user);
  }
  mysql_query(sql, param, callback);
};

//修改营业执照
module.exports.chgLice = function(user, comp, lice, callback) {
  var sql = '';
  var param = [];
  if (comp > 0){
    sql = 'UPDATE wm_comp SET lice = ? WHERE comp = ?;';
    param.push(lice, comp);
  }
  else {
    sql = 'UPDATE wm_user SET lice = ? WHERE user = ?;';
    param.push(lice, user);
  }
  mysql_query(sql, param, callback);
};

//修改专家头像
module.exports.chgExpert = function(experts, ExpertHead, callback) {
  var sql = '';
  var param = [];
  console.log('experts='+experts);
  console.log('ExpertHead='+ExpertHead);
  sql = 'UPDATE wm_experts SET ExpertHead = ? WHERE experts = ?;';
  param.push(ExpertHead, experts);
  mysql_query(sql, param, callback);
};

//修改头像
module.exports.chgHeadLogo = function(user, HeadLogo, callback) {
  console.log(user);
  console.log(HeadLogo);
  var sql = '';
  var param = [];
  sql = 'UPDATE wm_user SET HeadLogo = ? WHERE user = ?;';
  param.push(HeadLogo, user);
  mysql_query(sql, param, callback);
};
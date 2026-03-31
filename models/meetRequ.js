/**
 * Created by willwoo on 15/12/2016.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');
//普通运价服务列表
module.exports.getT1Requs = function (meetChat, callback) {
  mysql_query('select ta.meetRequ, tb.servName, tc.carrName, td.portName depaPortName, te.portName destPortName from ' +
    'wm_meetRequ ta left join wm_serv tb on ta.serv = tb.serv left join wm_carr tc on ta.carr = tc.carr left join ' +
    'wm_port td on ta.depaPort = td.port left join wm_port te on ta.destPort = te.port where tb.servType = 1 and ta.meetChat = ?;',
    [meetChat], callback);
};

//咨询服务列表
module.exports.getT2Requs = function(meetChat, callback) {
  mysql_query('select ta.meetRequ, tb.servName, tc.name servOptiName, td.portName from wm_meetRequ ta left join wm_serv ' +
    'tb on ta.serv = tb.serv left join wm_servOpti tc on ta.servOpti = tc.servOpti left join wm_port td on ta.port = ' +
    'td.port where tb.servType = 2 and ta.meetChat = ?;', [meetChat], callback);
};

//特种运价服务列表
module.exports.getT3Requs = function(meetChat, callback) {
  mysql_query('select ta.meetRequ, tb.servName, tc.portName from wm_meetRequ ta left join wm_serv tb on ta.serv = ' +
    'tb.serv left join wm_port tc on ta.port = tc.port where tb.servType = 3 and ta.meetChat = ?;', [meetChat], callback);
};

//删除
module.exports.deleteRequ = function(meetRequ, callback) {
  mysql_query('delete from wm_meetRequ where meetRequ = ?;', [meetRequ], callback);
};

//创建
module.exports.newRequ = function(meetChat, serv, servOpti, port, depaPort, destPort, carr, callback) {
  mysql_query('insert into wm_meetRequ(meetChat, serv, servOpti, port, depaPort, destPort, carr, enab) values(?, ?, ?, ' +
    '?, ?, ?, ?, 1);', [meetChat, serv, servOpti, port, depaPort, destPort, carr], callback);
};